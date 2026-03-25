import Card from "../common/Card";

const GOAL_LABELS = {
  frontend: "Frontend",
  backend: "Backend",
  "full-stack": "Full-Stack",
  data: "Data",
  devops: "DevOps",
  mobile: "Mobile"
};

export default function CareerGoalCard({ careerGoalGuidance }) {
  const goal = careerGoalGuidance?.goal || "";
  const alignmentScore = careerGoalGuidance?.alignmentScore || 0;
  const label = careerGoalGuidance?.label || "Career goal not set";
  const description = careerGoalGuidance?.description || "";
  const matchedSkills = careerGoalGuidance?.matchedSkills || [];
  const missingSignals = careerGoalGuidance?.missingSignals || [];
  const strengths = careerGoalGuidance?.strengths || [];
  const nextActions = careerGoalGuidance?.nextActions || [];

  return (
    <Card>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-accent-300">Career Goal Mode</p>
          <h3 className="mt-2 text-xl font-semibold text-white">{label}</h3>
          <p className="mt-2 text-sm text-slate-400">{description}</p>
          {goal ? (
            <span className="mt-3 inline-flex rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-accent-200">
              {GOAL_LABELS[goal] || goal}
            </span>
          ) : null}
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-950/60 px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Alignment</p>
          <p className="mt-2 text-4xl font-semibold text-white">{alignmentScore}%</p>
          <p className="mt-2 text-sm text-slate-400">{careerGoalGuidance?.status || "Choose a goal"}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Current strengths</p>
            <div className="mt-3 space-y-3">
              {strengths.length ? (
                strengths.map((item) => (
                  <p key={item} className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-100">
                    {item}
                  </p>
                ))
              ) : (
                <p className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-400">
                  Goal-specific strengths will appear once you select a track.
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Matched skill evidence</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {matchedSkills.length ? (
                matchedSkills.map((skill) => (
                  <span key={skill.name} className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
                    {skill.name} {skill.level}%
                  </span>
                ))
              ) : (
                <span className="rounded-full border border-slate-700 bg-white/5 px-3 py-2 text-sm text-slate-400">
                  No goal-aligned skill evidence yet
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Missing signals</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {missingSignals.length ? (
                missingSignals.map((signal) => (
                  <span key={signal} className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
                    {signal}
                  </span>
                ))
              ) : (
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
                  Core signals are already visible
                </span>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Next actions</p>
            <div className="mt-3 space-y-3">
              {nextActions.length ? (
                nextActions.map((action) => (
                  <p key={action} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-200">
                    {action}
                  </p>
                ))
              ) : (
                <p className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-400">
                  Set a goal to receive track-specific actions.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
