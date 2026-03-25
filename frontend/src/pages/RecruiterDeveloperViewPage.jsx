import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { useAuth } from "../hooks/useAuth";
import { useFeedbackThreads } from "../hooks/useFeedback";
import { usePublicProfileSummary } from "../hooks/useProfileSummary";
import { useOutreachTemplates, useSavedRecruiterCandidates } from "../hooks/useRecruiterTalent";
import { sendRecruiterFeedback } from "../services/feedbackService";
import { removeRecruiterCandidate, saveRecruiterCandidate } from "../services/recruiterService";

const STAGE_OPTIONS = [
  { value: "saved", label: "Saved" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "archived", label: "Archived" }
];

const buildRecruiterExpectations = (summary) => {
  const topSkills = summary?.topSkills || [];
  const featuredRepositories = summary?.featuredRepositories || [];

  return [
    `Top visible skill is ${topSkills[0]?.name || "not yet clear"}, so the strongest repositories should make that skill obvious in README and structure.`,
    "Recruiters expect at least one project with clear setup steps, architecture clues, and a real GitHub repository link.",
    featuredRepositories.some((project) => project.demoUrl)
      ? "This profile already has live project proof. Prioritize projects where both code quality and deployed UX are visible."
      : "Add live demo links to improve recruiter confidence beyond code-only review."
  ];
};

export default function RecruiterDeveloperViewPage() {
  const { developerId } = useParams();
  const { user } = useAuth();
  const isRecruiterViewer = user?.role === "recruiter";
  const { data: summary, isLoading, isError } = usePublicProfileSummary(developerId);
  const { data: savedCandidates = [] } = useSavedRecruiterCandidates(isRecruiterViewer);
  const { data: feedbackThreads = [] } = useFeedbackThreads(isRecruiterViewer);
  const { data: outreachTemplates = [] } = useOutreachTemplates(isRecruiterViewer);
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");
  const [stage, setStage] = useState("saved");
  const [isSaving, setIsSaving] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const savedState = useMemo(
    () => savedCandidates.find((candidate) => candidate.username === developerId)?.savedState || null,
    [developerId, savedCandidates]
  );

  useEffect(() => {
    setNote(savedState?.note || "");
    setStage(savedState?.stage || "saved");
  }, [savedState]);

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading developer profile...</p>;
  }

  if (isError || !summary?.user) {
    return (
      <Card>
        <h2 className="text-2xl font-semibold text-white">Developer not found</h2>
        <p className="mt-2 text-slate-400">The selected leaderboard profile is not available.</p>
      </Card>
    );
  }

  const developer = summary.user;
  const metrics = summary.metrics || {};
  const topSkills = summary.topSkills || [];
  const projects = summary.featuredRepositories || [];
  const recruiterExpectations = buildRecruiterExpectations(summary);
  const scoreBreakdown = summary.scoreBreakdown || {};
  const feedbackThread = feedbackThreads.find((thread) => thread.participant?.username === developer.username);
  const selectedTemplate = outreachTemplates.find((template) => template.id === selectedTemplateId) || null;

  const refreshRecruiterData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["recruiter-search"] }),
      queryClient.invalidateQueries({ queryKey: ["recruiter-saved"] }),
      queryClient.invalidateQueries({ queryKey: ["public-profile-summary", developer.username] }),
      queryClient.invalidateQueries({ queryKey: ["feedback-threads"] }),
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
    ]);
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      await saveRecruiterCandidate(developer._id, { stage, note });
      await refreshRecruiterData();
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async () => {
    setIsSaving(true);

    try {
      await removeRecruiterCandidate(developer._id);
      await refreshRecruiterData();
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendFeedback = async () => {
    const trimmed = feedbackMessage.trim();
    if (!trimmed) {
      return;
    }

    setIsSendingFeedback(true);

    try {
      await sendRecruiterFeedback(developer._id, { message: trimmed, stage });
      setFeedbackMessage("");
      await refreshRecruiterData();
    } finally {
      setIsSendingFeedback(false);
    }
  };

  const applyTemplate = () => {
    if (!selectedTemplate) {
      return;
    }

    setFeedbackMessage(selectedTemplate.body);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="bg-gradient-to-br from-slate-900/95 via-slate-900/80 to-accent-500/10">
          <p className="text-xs uppercase tracking-[0.28em] text-accent-200">Recruiter Decision View</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">{developer.name || developer.username}</h2>
          <p className="mt-2 text-slate-300">
            {developer.bio || "Public GitHub-derived profile showing detected technologies, project quality, and recruiter-facing signals."}
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Score</p>
              <p className="mt-2 text-2xl font-semibold text-accent-300">{metrics.developerScore ?? 0}</p>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Status</p>
              <p className="mt-2 text-lg font-semibold text-emerald-300">{metrics.skillStatus || "Foundational"}</p>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Consistency</p>
              <p className="mt-2 text-lg font-semibold text-white">{metrics.consistencyScore ?? 0}%</p>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Momentum</p>
              <p className="mt-2 text-lg font-semibold text-emerald-300">
                {metrics.momentum >= 0 ? "+" : ""}
                {metrics.momentum ?? 0}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-white">Pipeline Actions</h3>
          <p className="mt-3 text-sm text-slate-300">
            Save this candidate, move them through the hiring stage, and keep private recruiter notes.
          </p>

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Stage</span>
              <select
                value={stage}
                onChange={(event) => setStage(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none transition focus:border-accent-500"
              >
                {STAGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Private Note</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={5}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
                placeholder="Why this candidate matters, interview focus, or follow-up points..."
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <Button disabled={isSaving} onClick={handleSave}>
                {isSaving ? "Saving..." : savedState ? "Update Candidate" : "Save Candidate"}
              </Button>
              {savedState ? (
                <Button variant="secondary" disabled={isSaving} onClick={handleRemove}>
                  Remove
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <h3 className="text-lg font-semibold text-white">Explainable Scorecard</h3>
          <p className="mt-2 text-sm text-slate-400">
            These metrics combine skill evidence, repository quality, consistency, and project presentation.
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {[
              ["Developer score", scoreBreakdown.developerScore ?? 0],
              ["Overall skill", `${scoreBreakdown.overallSkillScore ?? 0}%`],
              ["Consistency", `${scoreBreakdown.consistencyScore ?? 0}%`],
              ["Recruiter readiness", `${scoreBreakdown.recruiterReadiness ?? 0}%`],
              ["Profile strength", `${scoreBreakdown.profileStrength ?? 0}%`],
              ["Avg repo quality", `${scoreBreakdown.repoQualityAverage ?? 0}%`],
              ["Avg repo activity", `${scoreBreakdown.activityAverage ?? 0}%`],
              ["Momentum", `${scoreBreakdown.momentum >= 0 ? "+" : ""}${scoreBreakdown.momentum ?? 0}`]
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-slate-950/60 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
                <p className="mt-2 text-lg font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-white">What Recruiters Expect</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            {recruiterExpectations.map((item, index) => (
              <div key={item} className="flex items-start gap-3 rounded-2xl bg-slate-950/60 p-3">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-500 text-xs font-semibold text-white">
                  {index + 1}
                </div>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Candidate Snapshot</h3>
            <p className="mt-2 text-sm text-slate-400">
              Recruiter-facing profile details shared by the developer alongside GitHub evidence.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-300">
            {developer.availabilityStatus ? (
              <span className="rounded-full bg-white/5 px-3 py-1">Availability {developer.availabilityStatus}</span>
            ) : null}
            {developer.preferredRole ? (
              <span className="rounded-full bg-white/5 px-3 py-1">{developer.preferredRole}</span>
            ) : null}
            {developer.yearsOfExperience ? (
              <span className="rounded-full bg-white/5 px-3 py-1">{developer.yearsOfExperience} years</span>
            ) : null}
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-300">
          {developer.headline || developer.bio || "No custom developer headline has been added yet."}
        </p>

        {developer.portfolioUrl || developer.linkedinUrl || developer.resumeUrl ? (
          <div className="mt-4 flex flex-wrap gap-3">
            {developer.portfolioUrl ? (
              <a
                href={developer.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5"
              >
                Portfolio
              </a>
            ) : null}
            {developer.linkedinUrl ? (
              <a
                href={developer.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5"
              >
                LinkedIn
              </a>
            ) : null}
            {developer.resumeUrl ? (
              <a
                href={developer.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5"
              >
                Resume
              </a>
            ) : null}
          </div>
        ) : null}
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <h3 className="text-lg font-semibold text-white">Skill Evidence</h3>
          <p className="mt-2 text-sm text-slate-400">
            Each visible skill below includes repo-level proof instead of only a score.
          </p>

          <div className="mt-5 space-y-4">
            {topSkills.map((skill) => (
              <div key={skill.name} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">{skill.name}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {skill.category} across {skill.repoCount} repos with {skill.evidenceCount} evidence points
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-accent-300">{skill.level}%</p>
                </div>
                <div className="mt-4 space-y-2">
                  {(skill.evidence || []).map((evidence) => (
                    <div key={`${skill.name}-${evidence.repositoryName}-${evidence.detail}`} className="rounded-2xl bg-white/5 p-3 text-sm text-slate-300">
                      <p className="font-medium text-white">{evidence.repositoryName}</p>
                      <p className="mt-1 text-xs text-slate-400">{evidence.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-white">Projects and Demo Proof</h3>
          <p className="mt-2 text-sm text-slate-400">
            These are synced repositories with the strongest recruiter-facing signals.
          </p>

          <div className="mt-5 space-y-4">
            {projects.map((project) => (
                <div key={project.id} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-lg font-semibold text-white">{project.name}</p>
                        {project.isPinned ? (
                          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-200">
                            Pinned
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm text-slate-400">{project.description || "No description provided."}</p>
                    </div>
                  <p className="text-sm font-semibold text-accent-300">{project.qualityScore}%</p>
                </div>
                <p className="mt-3 text-sm text-slate-300">
                  Activity {project.activityScore}% | Primary language {project.primaryLanguage || "Unknown"}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.demoUrl ? (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-2xl border border-accent-500/30 bg-accent-500/10 px-4 py-2 text-sm font-medium text-accent-200"
                    >
                      Open Demo
                    </a>
                  ) : null}
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200"
                    >
                      Open GitHub Repo
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-white">Back to Search</h3>
            <p className="mt-2 text-sm text-slate-400">
              Continue exploring the live recruiter search and shortlist workflow.
            </p>
          </div>
          <Link className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5" to="/recruiter">
            Recruiter Search
          </Link>
        </div>
      </Card>

      {isRecruiterViewer ? (
        <Card>
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">Feedback Inbox</h3>
              <p className="mt-2 text-sm text-slate-400">
                Share actionable feedback so the developer can understand what to improve and reply with follow-up questions.
              </p>
            </div>
            {feedbackThread ? (
              <Link
                to={`/inbox?thread=${feedbackThread.id}`}
                className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5"
              >
                Open Inbox
              </Link>
            ) : null}
          </div>

          {feedbackThread?.lastMessagePreview ? (
            <div className="mt-5 rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Latest message</p>
              <p className="mt-2 text-sm text-slate-300">{feedbackThread.lastMessagePreview}</p>
            </div>
          ) : null}

          {outreachTemplates.length ? (
            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
              <select
                value={selectedTemplateId}
                onChange={(event) => setSelectedTemplateId(event.target.value)}
                className="rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
              >
                <option value="">Use outreach template</option>
                {outreachTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.title}
                  </option>
                ))}
              </select>
              <Button variant="secondary" onClick={applyTemplate} disabled={!selectedTemplateId}>
                Apply Template
              </Button>
            </div>
          ) : null}

          <label className="mt-5 block">
            <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Feedback for developer</span>
            <textarea
              value={feedbackMessage}
              onChange={(event) => setFeedbackMessage(event.target.value)}
              rows={5}
              className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
              placeholder="Explain what is working, what needs improvement, and what the developer should clarify or strengthen next..."
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-3">
            <Button disabled={isSendingFeedback || !feedbackMessage.trim()} onClick={handleSendFeedback}>
              {isSendingFeedback ? "Sending..." : "Send Feedback"}
            </Button>
            {feedbackThread ? (
              <p className="self-center text-sm text-slate-400">
                Future replies will continue in the inbox thread.
              </p>
            ) : null}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
