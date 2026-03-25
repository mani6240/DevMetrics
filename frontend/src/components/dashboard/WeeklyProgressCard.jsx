import Card from "../common/Card";

const formatDelta = (value) => {
  const numericValue = Number(value || 0);

  if (!numericValue) {
    return "No change";
  }

  return `${numericValue > 0 ? "+" : ""}${numericValue}`;
};

export default function WeeklyProgressCard({ report }) {
  if (!report) {
    return null;
  }

  return (
    <Card>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-accent-300">Weekly Progress Report</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">{report.headline}</h3>
          <p className="mt-2 max-w-3xl text-sm text-slate-400">{report.summary}</p>
        </div>
        <span className="rounded-full border border-slate-700 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-slate-300">
          {report.periodLabel || "Latest window"}
        </span>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {(report.metrics || []).map((metric) => (
          <div key={metric.label} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{metric.label}</p>
            <p className="mt-2 text-3xl font-semibold text-white">{metric.value}</p>
            <p className="mt-2 text-sm text-slate-400">{formatDelta(metric.delta)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Highlights</p>
          <div className="mt-3 space-y-3">
            {(report.highlights || []).map((item) => (
              <p key={item} className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-100">
                {item}
              </p>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Watchouts</p>
          <div className="mt-3 space-y-3">
            {(report.watchouts || []).length ? (
              report.watchouts.map((item) => (
                <p key={item} className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-100">
                  {item}
                </p>
              ))
            ) : (
              <p className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-400">
                No major watchouts right now. Keep your scored repositories active.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <span className="rounded-full border border-slate-700 bg-white/5 px-3 py-2 text-slate-200">
          Commits this week: {report.commitsThisWeek ?? 0}
        </span>
        <span className="rounded-full border border-slate-700 bg-white/5 px-3 py-2 text-slate-200">
          Active repos: {report.activeReposThisWeek ?? 0}
        </span>
        {(report.newSkills || []).map((skill) => (
          <span key={skill} className="rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-2 text-accent-200">
            New skill signal: {skill}
          </span>
        ))}
      </div>
    </Card>
  );
}
