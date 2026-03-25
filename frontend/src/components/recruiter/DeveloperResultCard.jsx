import { Link } from "react-router-dom";
import Button from "../common/Button";
import Card from "../common/Card";

const STAGE_OPTIONS = [
  { value: "saved", label: "Saved" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "archived", label: "Archived" }
];

export default function DeveloperResultCard({
  developer,
  isCompared = false,
  isSaving = false,
  onCompareToggle,
  onRemove,
  onSave,
  showCompareAction = true,
  showSavedNote = false
}) {
  const savedStage = developer.savedState?.stage || "saved";

  return (
    <Card>
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/15 text-sm font-semibold text-accent-200">
              {(developer.name || developer.username).slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{developer.name}</h3>
              <p className="text-sm text-slate-400">@{developer.username}</p>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-300">
            {developer.headline || developer.bio || "No public summary added yet."}
          </p>

          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
            <span className="rounded-full bg-white/5 px-3 py-1">{developer.metrics.primaryRole}</span>
            {developer.availabilityStatus ? (
              <span className="rounded-full bg-white/5 px-3 py-1">Availability {developer.availabilityStatus}</span>
            ) : null}
            <span className="rounded-full bg-white/5 px-3 py-1">
              Readiness {developer.metrics.recruiterReadiness}%
            </span>
            <span className="rounded-full bg-white/5 px-3 py-1">
              Demos {developer.portfolio.liveDemoCount}
            </span>
            <span className="rounded-full bg-white/5 px-3 py-1">
              Best repo quality {developer.portfolio.bestRepoQuality}%
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
            {(developer.topSkills || []).map((skill) => (
              <span key={`${developer.username}-${skill.name}`} className="rounded-full bg-accent-500/10 px-3 py-1 text-accent-200">
                {skill.name} {skill.level ? `${skill.level}%` : ""}
              </span>
            ))}
          </div>

          {showSavedNote && developer.savedState?.note ? (
            <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Recruiter Note</p>
              <p className="mt-2">{developer.savedState.note}</p>
            </div>
          ) : null}

          {developer.portfolioUrl || developer.linkedinUrl || developer.resumeUrl ? (
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {developer.portfolioUrl ? (
                <a
                  href={developer.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-slate-700 px-3 py-1 text-slate-200"
                >
                  Portfolio
                </a>
              ) : null}
              {developer.linkedinUrl ? (
                <a
                  href={developer.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-slate-700 px-3 py-1 text-slate-200"
                >
                  LinkedIn
                </a>
              ) : null}
              {developer.resumeUrl ? (
                <a
                  href={developer.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-slate-700 px-3 py-1 text-slate-200"
                >
                  Resume
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="grid gap-3 rounded-3xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300 xl:min-w-72">
          <div className="flex items-center justify-between gap-4">
            <span>Developer score</span>
            <span className="rounded-2xl bg-accent-500/10 px-3 py-2 font-semibold text-accent-300">
              {developer.metrics.developerScore}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>Consistency</span>
            <span>{developer.metrics.consistencyScore}%</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>Momentum</span>
            <span className={developer.metrics.momentum >= 0 ? "text-emerald-300" : "text-rose-300"}>
              {developer.metrics.momentum >= 0 ? "+" : ""}
              {developer.metrics.momentum}
            </span>
          </div>
          <label className="space-y-2">
            <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Pipeline Stage</span>
            <select
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none transition focus:border-accent-500"
              value={savedStage}
              disabled={isSaving}
              onChange={(event) =>
                onSave?.(developer, {
                  stage: event.target.value,
                  note: developer.savedState?.note || ""
                })
              }
            >
              {STAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          to={`/recruiter/developers/${developer.username}`}
          className="inline-flex items-center justify-center rounded-2xl bg-accent-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-accent-400"
        >
          View Profile
        </Link>
        <Button
          variant={developer.savedState ? "secondary" : "ghost"}
          disabled={isSaving}
          onClick={() =>
            developer.savedState
              ? onRemove?.(developer)
              : onSave?.(developer, {
                  stage: "saved",
                  note: ""
                })
          }
        >
          {isSaving ? "Saving..." : developer.savedState ? "Remove" : "Save"}
        </Button>
        {showCompareAction ? (
          <Button variant={isCompared ? "secondary" : "ghost"} onClick={() => onCompareToggle?.(developer.username)}>
            {isCompared ? "Remove Compare" : "Compare"}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
