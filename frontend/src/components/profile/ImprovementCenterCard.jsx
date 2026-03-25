import Card from "../common/Card";

const PRIORITY_STYLES = {
  high: "border-rose-500/30 bg-rose-500/10 text-rose-200",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  low: "border-sky-500/30 bg-sky-500/10 text-sky-200"
};

const formatPriority = (priority) => {
  if (!priority) {
    return "Focus";
  }

  return `${priority.charAt(0).toUpperCase()}${priority.slice(1)} impact`;
};

export default function ImprovementCenterCard({ improvementCenter }) {
  const items = improvementCenter?.items || [];
  const strengths = improvementCenter?.strengths || [];
  const openActionCount = improvementCenter?.openActionCount || 0;

  return (
    <Card>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-accent-300">Improvement Center</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Highest-impact upgrades for your developer profile</h3>
          <p className="mt-2 text-sm text-slate-400">
            These recommendations are generated from your live profile fields, visible repositories, documentation signals, and recent activity.
          </p>
        </div>
        <div className="rounded-3xl border border-accent-500/25 bg-accent-500/10 px-4 py-3 text-sm text-accent-100">
          <p className="text-xs uppercase tracking-[0.2em] text-accent-200">Open actions</p>
          <p className="mt-1 text-2xl font-semibold text-white">{openActionCount}</p>
        </div>
      </div>

      {strengths.length ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {strengths.map((strength) => (
            <span key={strength} className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100">
              {strength}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        {items.length ? (
          items.map((item) => (
            <div key={item.id} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.22em] ${
                        PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.medium
                      }`}
                    >
                      {formatPriority(item.priority)}
                    </span>
                    <span className="rounded-full border border-slate-700 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-300">
                      {item.category}
                    </span>
                  </div>
                  <h4 className="mt-3 text-lg font-semibold text-white">{item.title}</h4>
                  <p className="mt-2 text-sm text-slate-300">{item.detail}</p>
                </div>
                <p className="rounded-2xl bg-white/5 px-3 py-2 text-sm text-slate-200">{item.progressLabel}</p>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Recommended action</p>
                  <p className="mt-2 text-sm text-slate-200">{item.action}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Why it matters</p>
                  <p className="mt-2 text-sm text-slate-200">{item.impact}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 p-5 text-sm text-emerald-100">
            Your profile looks strong right now. Keep your pinned projects, demos, and recent activity fresh so recruiters keep seeing a high-trust profile.
          </div>
        )}
      </div>
    </Card>
  );
}
