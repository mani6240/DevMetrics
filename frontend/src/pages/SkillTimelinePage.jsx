import SkillGrowthChart from "../components/dashboard/SkillGrowthChart";
import { useSkillGrowth } from "../hooks/useDashboard";

const formatMonthLabel = (value) =>
  new Date(value).toLocaleString("en-US", {
    month: "short"
  });

export default function SkillTimelinePage() {
  const { data: snapshots = [], isLoading, isError } = useSkillGrowth();

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading skill timeline...</p>;
  }

  if (isError) {
    return <p className="text-sm text-rose-300">Could not load skill timeline.</p>;
  }

  const latestByMonth = new Map();

  snapshots.forEach((snapshot) => {
    const date = new Date(snapshot.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    latestByMonth.set(key, snapshot);
  });

  const skillGrowth = [...latestByMonth.values()].slice(-12).map((snapshot) => ({
    month: formatMonthLabel(snapshot.date),
    skill: snapshot.skillScore || 0,
    consistency: snapshot.consistencyScore || 0
  }));

  if (!skillGrowth.length) {
    return <p className="text-sm text-slate-400">Sync GitHub to build your skill timeline.</p>;
  }

  return <SkillGrowthChart data={skillGrowth} />;
}
