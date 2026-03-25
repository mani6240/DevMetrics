import Card from "../common/Card";

export default function RankCard({ rank = 0, totalDevelopers = 0, score = 0 }) {
  const hasRank = rank > 0;
  const percentile = hasRank && totalDevelopers > 0
    ? Math.max(1, Math.round(((totalDevelopers - rank + 1) / totalDevelopers) * 100))
    : 0;

  return (
    <Card className="bg-gradient-to-br from-accent-600/20 to-sky-500/10">
      <p className="text-sm text-slate-300">Leaderboard Rank</p>
      <h3 className="mt-3 text-5xl font-semibold text-white">{hasRank ? `#${rank}` : "--"}</h3>
      <p className="mt-3 text-sm text-slate-400">
        {hasRank
          ? `Top ${percentile}% of visible developers with a score of ${score}.`
          : "Connect GitHub and sync analytics to earn a live leaderboard rank."}
      </p>
    </Card>
  );
}
