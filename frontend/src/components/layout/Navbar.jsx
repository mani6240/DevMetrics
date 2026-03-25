import { Bell, LogOut, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../common/Button";
import { useAuth } from "../../hooks/useAuth";
import { useNotifications } from "../../hooks/useNotifications";
import { searchRecruiterTalent } from "../../services/recruiterService";

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const [searchError, setSearchError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const isRecruiter = user?.role === "recruiter";
  const { data: notifications = [] } = useNotifications(Boolean(user));
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const searchPlaceholder =
    isRecruiter ? "Search developers" : "Search developers or repos";

  useEffect(() => {
    if (!isRecruiter) {
      setSearchValue("");
      setSearchError("");
      return;
    }

    const nextParams = new URLSearchParams(location.search);
    setSearchValue(nextParams.get("q") || "");
    setSearchError("");
  }, [isRecruiter, location.search]);

  const handleRecruiterSearch = async (event) => {
    event.preventDefault();

    const query = searchValue.trim();
    if (!query) {
      navigate("/recruiter");
      return;
    }

    setSearchError("");
    setIsSearching(true);

    try {
      const results = await searchRecruiterTalent({
        q: query,
        minScore: 0,
        minReadiness: 0
      });
      const normalizedQuery = query.toLowerCase();
      const exactMatch = results.find(
        (developer) =>
          developer.username?.toLowerCase() === normalizedQuery ||
          developer.name?.toLowerCase() === normalizedQuery
      );

      if (exactMatch) {
        navigate(`/recruiter/developers/${exactMatch.username}`);
        return;
      }

      if (results.length === 1) {
        navigate(`/recruiter/developers/${results[0].username}`);
        return;
      }

      if (results.length > 1) {
        navigate(`/recruiter?q=${encodeURIComponent(query)}&minScore=0&minReadiness=0`);
        return;
      }

      setSearchError("No developer found for that search.");
    } catch {
      setSearchError("Could not search developers right now.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-4 lg:px-8">
        <div>
          <h1 className="text-lg font-semibold text-white">DevMetrics</h1>
          <p className="text-sm text-slate-400">Developer skill analytics platform</p>
        </div>
        {isRecruiter ? (
          <div className="hidden md:block">
            <form
              className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-3 py-2"
              onSubmit={handleRecruiterSearch}
            >
              <Search size={16} className="text-slate-400" />
              <input
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                className="w-56 bg-transparent text-sm outline-none placeholder:text-slate-500"
                placeholder={searchPlaceholder}
              />
              <button
                type="submit"
                className="rounded-xl bg-accent-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-accent-400"
                disabled={isSearching}
              >
                {isSearching ? "..." : "Search"}
              </button>
            </form>
            {searchError ? <p className="mt-2 text-xs text-rose-300">{searchError}</p> : null}
          </div>
        ) : (
          <div className="hidden items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-3 py-2 md:flex">
            <Search size={16} className="text-slate-400" />
            <input
              className="w-56 bg-transparent text-sm outline-none placeholder:text-slate-500"
              placeholder={searchPlaceholder}
            />
          </div>
        )}
        <div className="flex items-center gap-3">
          <button
            className="relative rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-slate-300"
            onClick={() => navigate("/notifications")}
          >
            <Bell size={18} />
            {unreadCount > 0 ? (
              <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1.5 text-[10px] font-semibold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </button>
          <div className="hidden text-right md:block">
            <p className="text-sm font-medium text-white">{user?.name || user?.username || "DevMetrics User"}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{user?.role || "developer"}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-500 font-semibold text-white">
            {(user?.name || user?.username || "DM").slice(0, 2).toUpperCase()}
          </div>
          <Button
            variant="ghost"
            className="px-3 py-3"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            <LogOut size={16} />
          </Button>
        </div>
      </div>
    </header>
  );
}
