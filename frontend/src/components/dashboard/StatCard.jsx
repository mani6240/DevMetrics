import Card from "../common/Card";

export default function StatCard({ label, value, change }) {
  return (
    <Card>
      <p className="text-sm text-slate-400">{label}</p>
      <div className="mt-3 flex items-end justify-between">
        <h3 className="text-3xl font-semibold text-white">{value}</h3>
        <span className="rounded-full bg-accent-500/10 px-3 py-1 text-xs text-accent-300">{change}</span>
      </div>
    </Card>
  );
}
