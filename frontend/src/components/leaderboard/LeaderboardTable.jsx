import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import Card from "../common/Card";

export default function LeaderboardTable({ rows }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRows = rows.filter((row) => {
    const query = searchQuery.toLowerCase();
    return (
      row.name?.toLowerCase().includes(query) ||
      row.username?.toLowerCase().includes(query) ||
      row.stack?.toLowerCase().includes(query) ||
      row.skillStatus?.toLowerCase().includes(query)
    );
  });

  return (
    <Card className="overflow-hidden">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Developer Leaderboard</h3>
          <p className="text-sm text-slate-400">Ranked by score, delivery consistency, skill depth, and recruiter readiness</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name, username, or skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 py-2 pl-9 pr-9 text-sm text-white placeholder-slate-500 transition focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500/20 md:w-72"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="inline-flex w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs uppercase tracking-[0.24em] text-emerald-300">
            Live snapshot
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[830px]">
          <div className="grid grid-cols-[72px_2.1fr_1fr_0.9fr_80px_108px_98px_80px] gap-2 border-b border-slate-800 px-4 py-3 text-xs uppercase tracking-[0.2em] text-slate-500">
            <p>Rank</p>
            <p>Developer</p>
            <p>Role</p>
            <p>Skill Status</p>
            <p className="text-right">Score</p>
            <p className="text-right pr-2">Consistency</p>
            <p className="text-right pl-2">Momentum</p>
            <p className="text-right">Repos</p>
          </div>
          <div className="divide-y divide-slate-800/80">
            {filteredRows.length > 0 ? (
              filteredRows.map((row, index) => (
              <div
                key={row.username}
                className="grid cursor-pointer grid-cols-[72px_2.1fr_1fr_0.9fr_80px_108px_98px_80px] items-center gap-2 px-4 py-4 transition hover:bg-white/[0.03]"
                onClick={() => navigate(`/u/${row.username}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    navigate(`/u/${row.username}`);
                  }
                }}
              >
                <div>
                  <div className="inline-flex min-w-[48px] items-center justify-center rounded-xl bg-white/5 px-3 py-2 text-sm font-semibold text-white">
                    #{index + 1}
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-white">{row.name}</p>
                  <p className="truncate text-sm text-slate-400">@{row.username}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {(row.topSkills || []).map((skill) => `${skill.name} ${skill.level}%`).join(" | ") || "No skills detected yet"}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{row.stack}</p>
                  <p className="truncate text-xs text-slate-500">Recruiter readiness {row.recruiterReadiness ?? 0}%</p>
                </div>
                <div className="min-w-0">
                  <span className="inline-flex max-w-full truncate rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                    {row.skillStatus}
                  </span>
                </div>
                <p className="text-right text-base font-semibold text-accent-300">{row.score}</p>
                <p className="text-right pr-2 text-sm font-medium text-white">{row.consistency}%</p>
                <p className="text-right pl-2 text-sm font-medium text-emerald-300">{row.momentum}</p>
                <p className="text-right text-sm text-slate-300">{row.repos}</p>
              </div>
              ))
            ) : (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-slate-400">No developers found matching "{searchQuery}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
