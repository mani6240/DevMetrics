import {
  BarChart3,
  Bell,
  Briefcase,
  FolderKanban,
  Home,
  Inbox,
  LineChart,
  Medal,
  Settings,
  User,
  Users
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function Sidebar() {
  const { user } = useAuth();
  const isRecruiter = user?.role === "recruiter";
  const items = isRecruiter
    ? [
        { to: "/recruiter", label: "Recruiter", icon: Briefcase },
        { to: "/leaderboard", label: "Leaderboard", icon: Medal },
        { to: "/recruiter/pipeline", label: "Saved Pipeline", icon: Users },
        { to: "/inbox", label: "Inbox", icon: Inbox },
        { to: "/notifications", label: "Notifications", icon: Bell },
        { to: "/settings", label: "Settings", icon: Settings }
      ]
    : [
        { to: "/dashboard", label: "Dashboard", icon: Home },
        { to: "/profile", label: "Profile", icon: User },
        { to: "/repositories", label: "Repositories", icon: FolderKanban },
        { to: "/skill-timeline", label: "Skill Timeline", icon: LineChart },
        { to: "/quality-analysis", label: "Quality Analysis", icon: BarChart3 },
        { to: "/leaderboard", label: "Leaderboard", icon: Medal },
        { to: "/inbox", label: "Inbox", icon: Inbox },
        { to: "/notifications", label: "Notifications", icon: Bell },
        { to: "/settings", label: "Settings", icon: Settings }
      ];

  return (
    <aside className="hidden h-screen w-80 shrink-0 overflow-y-auto border-r border-slate-800/80 bg-slate-950/80 p-5 lg:sticky lg:top-0 lg:block">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-900/55 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500 font-semibold text-white">
            {(user?.name || user?.username || "DM").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-white">{user?.name || user?.username || "Signed in user"}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">{user?.role || "developer"}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-white/5 p-3">
            <p className="text-slate-400">{isRecruiter ? "Workspace" : "Profile"}</p>
            <p className="mt-1 font-semibold text-white">{isRecruiter ? "Discovery" : "82%"}</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <p className="text-slate-400">{isRecruiter ? "Access" : "Momentum"}</p>
            <p className="mt-1 font-semibold text-emerald-300">{isRecruiter ? "Recruiter" : "+6 pts"}</p>
          </div>
        </div>
      </div>
      <nav className="mt-6 space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-accent-500 text-white"
                    : "text-slate-300 hover:bg-slate-900/80 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="mt-6 rounded-[2rem] border border-slate-800 bg-slate-900/55 p-4">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
          {isRecruiter ? "Hiring Focus" : "Current Focus"}
        </p>
        <p className="mt-3 text-sm font-medium text-white">
          {isRecruiter ? "Candidate discovery" : "Leaderboard climb"}
        </p>
        <p className="mt-2 text-sm text-slate-400">
          {isRecruiter
            ? "Use discovery filters, compare candidates, and manage your saved pipeline from one place."
            : "Improve repository documentation and keep commit streak active to raise recruiter visibility."}
        </p>
      </div>
    </aside>
  );
}
