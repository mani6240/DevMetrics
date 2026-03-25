import Card from "../common/Card";

export default function ProfileCompletionCard({ profileCompletion }) {
  const percentage = profileCompletion?.percentage || 0;
  const completedCount = profileCompletion?.completedCount || 0;
  const totalCount = profileCompletion?.totalCount || 0;
  const status = profileCompletion?.status || "Getting started";
  const nextFocus = profileCompletion?.nextFocus || [];
  const tasks = profileCompletion?.tasks || [];

  return (
    <Card>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-accent-300">Profile Completion</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Build a recruiter-ready developer profile</h3>
          <p className="mt-2 text-sm text-slate-400">
            Completion tracks the essentials: public profile setup, recruiter context, curated repositories, and proof links.
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-3xl border border-slate-800 bg-slate-950/60 px-5 py-4">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-accent-500/30 bg-slate-950">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(rgba(34, 197, 94, 0.9) ${percentage * 3.6}deg, rgba(255, 255, 255, 0.06) 0deg)`
              }}
            />
            <div className="absolute inset-[7px] rounded-full bg-slate-950" />
            <span className="relative z-10 text-lg font-semibold text-white">{percentage}%</span>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Status</p>
            <p className="mt-2 text-lg font-semibold text-white">{status}</p>
            <p className="mt-1 text-sm text-slate-400">
              {completedCount}/{totalCount} core profile tasks complete
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Checklist</p>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`rounded-2xl border p-4 ${
                  task.completed
                    ? "border-emerald-500/20 bg-emerald-500/10"
                    : "border-slate-800 bg-slate-950/60"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      task.completed ? "bg-emerald-500 text-slate-950" : "bg-white/10 text-slate-200"
                    }`}
                  >
                    {task.completed ? "OK" : "TODO"}
                  </div>
                  <div>
                    <p className={`font-medium ${task.completed ? "text-emerald-50" : "text-white"}`}>{task.title}</p>
                    <p className={`mt-1 text-sm ${task.completed ? "text-emerald-50/80" : "text-slate-400"}`}>{task.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Next focus</p>
          {nextFocus.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {nextFocus.map((task) => (
                <div key={task.id} className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4">
                  <p className="font-medium text-amber-100">{task.title}</p>
                  <p className="mt-2 text-sm text-amber-50/80">{task.detail}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
              Your core profile checklist is complete. Keep your projects and demos fresh to maintain a strong public presence.
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
