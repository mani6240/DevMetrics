import LeaderboardTable from "../components/leaderboard/LeaderboardTable";
import Card from "../components/common/Card";
import { useLeaderboard } from "../hooks/useLeaderboard";

export default function LeaderboardPage() {
  const { data: leaderboardRows = [], isLoading, isError } = useLeaderboard();
  const topPerformer = leaderboardRows[0];
  const averageScore = leaderboardRows.length
    ? Math.round(leaderboardRows.reduce((total, row) => total + row.score, 0) / leaderboardRows.length)
    : 0;
  const strongestConsistency = leaderboardRows.length ? Math.max(...leaderboardRows.map((row) => row.consistency)) : 0;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-accent-500/20 via-slate-900/80 to-slate-900/80">
          <p className="text-xs uppercase tracking-[0.28em] text-accent-200">Top Performer</p>
          <h2 className="mt-3 text-2xl font-semibold text-white">{topPerformer?.name || "No synced developers"}</h2>
          <p className="mt-2 text-sm text-slate-300">
            {topPerformer
              ? `${topPerformer.skillStatus} status with ${topPerformer.consistency}% consistency and ${topPerformer.momentum} momentum.`
              : "Sync GitHub developer accounts to populate the live leaderboard."}
          </p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Average Score</p>
          <p className="mt-3 text-3xl font-semibold text-white">{averageScore}</p>
          <p className="mt-2 text-sm text-slate-400">The current cohort is being separated more by consistency than raw repository count.</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Best Consistency</p>
          <p className="mt-3 text-3xl font-semibold text-white">{strongestConsistency}%</p>
          <p className="mt-2 text-sm text-slate-400">High leaderboard movement comes from steady weekly output and cleaner project presentation.</p>
        </Card>
      </section>
      {isLoading ? <p className="text-sm text-slate-400">Loading leaderboard...</p> : null}
      {isError ? <p className="text-sm text-rose-300">Could not load leaderboard data.</p> : null}
      <LeaderboardTable rows={leaderboardRows} />
    </div>
  );
}
