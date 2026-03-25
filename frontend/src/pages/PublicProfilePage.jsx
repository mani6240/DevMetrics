import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import DeveloperProfileCard from "../components/profile/DeveloperProfileCard";
import { usePublicProfileSummary } from "../hooks/useProfileSummary";
import { useAuth } from "../hooks/useAuth";
import { getClientAppUrl } from "../utils/clientUrl";

const buildPublicHighlights = (summary) => {
  const metrics = summary?.metrics || {};
  const topSkills = summary?.topSkills || [];
  const featuredRepositories = summary?.featuredRepositories || [];

  return [
    `Recruiter readiness is ${metrics.recruiterReadiness ?? 0}% based on live repository evidence, quality, and documentation signals.`,
    topSkills[0]
      ? `${topSkills[0].name} is the strongest visible skill signal at ${topSkills[0].level}%.`
      : "No strong public skill evidence has been detected yet.",
    featuredRepositories[0]
      ? `${featuredRepositories[0].name} is the top featured project at ${featuredRepositories[0].qualityScore}% quality.`
      : "No public repositories are currently featured on this profile."
  ];
};

export default function PublicProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const { data: summary, isLoading, isError } = usePublicProfileSummary(username);
  const [copyButtonLabel, setCopyButtonLabel] = useState("Copy Link");
  const shouldPrint = searchParams.get("print") === "1";

  useEffect(() => {
    if (!shouldPrint || !summary) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      window.print();
    }, 500);

    return () => window.clearTimeout(timeoutId);
  }, [shouldPrint, summary]);

  if (isLoading) {
    return <div className="min-h-screen px-4 py-10 text-sm text-slate-400">Loading public profile...</div>;
  }

  if (isError) {
    return <div className="min-h-screen px-4 py-10 text-sm text-rose-300">Could not load this public profile.</div>;
  }

  if (!summary?.user) {
    return (
      <div className="min-h-screen px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-center shadow-panel backdrop-blur">
          <p className="text-xs uppercase tracking-[0.28em] text-accent-300">DevMetrics</p>
          <h1 className="mt-4 text-3xl font-semibold text-white">This profile is not public right now.</h1>
          <p className="mt-3 text-sm text-slate-400">
            The developer may have disabled public sharing or the username does not exist.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/">
              <Button>Back to Home</Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary">Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const metrics = summary.metrics || {};
  const topSkills = summary.topSkills || [];
  const featuredRepositories = summary.featuredRepositories || [];
  const publicHighlights = buildPublicHighlights(summary);
  const publicProfileUrl =
    typeof window !== "undefined" ? new URL(`u/${summary.user.username}`, getClientAppUrl()).toString() : `/u/${summary.user.username}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicProfileUrl);
      setCopyButtonLabel("Copied");
      window.setTimeout(() => setCopyButtonLabel("Copy Link"), 1800);
    } catch (error) {
      setCopyButtonLabel("Copy failed");
      window.setTimeout(() => setCopyButtonLabel("Copy Link"), 1800);
    }
  };

  const handleExportPdf = () => {
    window.print();
  };

  const handleMessageDeveloper = () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    navigate(`/inbox?selectDeveloper=${username}`);
  };

  return (
    <div className="public-profile-page min-h-screen px-4 py-8 lg:px-10">
      <header className="no-print mx-auto flex max-w-6xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link to="/" className="text-xs uppercase tracking-[0.28em] text-accent-300">
            DevMetrics
          </Link>
          <h1 className="mt-2 text-3xl font-semibold text-white">Public Developer Profile</h1>
          <p className="mt-2 text-sm text-slate-400">
            Shareable GitHub-based profile with recruiter-facing skill, project, and proof signals.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {currentUser?.role === "developer" && (
            <Button 
              className="flex items-center gap-2"
              onClick={handleMessageDeveloper}
            >
              <MessageSquare size={16} />
              Message Developer
            </Button>
          )}
          {currentUser?.role === "recruiter" && (
            <>
              <Button variant="secondary" onClick={handleCopyLink}>
                {copyButtonLabel}
              </Button>
              <Button onClick={handleExportPdf}>Export PDF</Button>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-6xl space-y-6">
        <DeveloperProfileCard
          summary={summary}
          className="print:border-slate-200 print:bg-white print:shadow-none print:[&_p]:text-slate-700 print:[&_h2]:text-slate-900 print:[&_span]:border-slate-300"
        />

        <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-6">
            <Card className="print:border-slate-200 print:bg-white print:shadow-none">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-white print:text-slate-900">Visible Skill Breakdown</h2>
                  <p className="text-sm text-slate-400 print:text-slate-600">
                    Derived from repository technologies, manifests, file hints, and GitHub language data.
                  </p>
                </div>
                <span className="rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-accent-200 print:border-slate-300 print:bg-slate-100 print:text-slate-700">
                  Public view
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {topSkills.length ? (
                  topSkills.map((skill) => (
                    <div key={skill.name} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4 print:border-slate-200 print:bg-white">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-white print:text-slate-900">{skill.name}</p>
                          <p className="mt-1 text-sm text-slate-400 print:text-slate-600">
                            {skill.category} skill across {skill.repoCount} repos with {skill.evidenceCount} evidence points
                          </p>
                        </div>
                        <p className="text-lg font-semibold text-accent-300 print:text-slate-900">{skill.level}%</p>
                      </div>
                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5 print:bg-slate-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent-500 to-emerald-400 print:bg-slate-900"
                          style={{ width: `${skill.level}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400 print:border-slate-200 print:bg-white print:text-slate-600">
                    No public skill evidence is visible yet.
                  </p>
                )}
              </div>
            </Card>

            <Card className="print:border-slate-200 print:bg-white print:shadow-none">
              <h2 className="text-lg font-semibold text-white print:text-slate-900">Featured Projects and Demo Proof</h2>
              <div className="mt-4 space-y-4">
                {featuredRepositories.length ? (
                  featuredRepositories.map((repo) => (
                    <div key={repo.id} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-5 print:border-slate-200 print:bg-white">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-white print:text-slate-900">{repo.name}</p>
                            {repo.isPinned ? (
                              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-200 print:border-slate-300 print:bg-slate-100 print:text-slate-700">
                                Pinned
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-2 text-sm text-slate-400 print:text-slate-600">
                            {repo.description || "No description provided."}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-accent-300 print:text-slate-900">{repo.qualityScore}% quality</p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300 print:text-slate-700">
                        {(repo.detectedSkills || []).map((skill) => (
                          <span key={`${repo.id}-${skill.name}`} className="rounded-full bg-white/5 px-3 py-1 print:bg-slate-100">
                            {skill.name}
                          </span>
                        ))}
                      </div>

                      <div className="no-print mt-4 flex flex-wrap gap-3">
                        {repo.demoUrl ? (
                          <a href={repo.demoUrl} target="_blank" rel="noreferrer">
                            <Button>Open Demo</Button>
                          </a>
                        ) : null}
                        {repo.repoUrl ? (
                          <a href={repo.repoUrl} target="_blank" rel="noreferrer">
                            <Button variant="secondary">Open GitHub Repo</Button>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400 print:border-slate-200 print:bg-white print:text-slate-600">
                    No public repositories are featured on this profile yet.
                  </p>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="print:border-slate-200 print:bg-white print:shadow-none">
              <h2 className="text-lg font-semibold text-white print:text-slate-900">Profile Snapshot</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-300 print:text-slate-700">
                <p>Primary role: {metrics.primaryRole || "Developer"}</p>
                <p>Developer score: {metrics.developerScore ?? 0}</p>
                <p>Overall skill score: {metrics.overallSkillScore ?? 0}%</p>
                <p>Consistency score: {metrics.consistencyScore ?? 0}%</p>
                <p>Recruiter readiness: {metrics.recruiterReadiness ?? 0}%</p>
              </div>
            </Card>

            <Card className="print:border-slate-200 print:bg-white print:shadow-none">
              <h2 className="text-lg font-semibold text-white print:text-slate-900">Public Highlights</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-300 print:text-slate-700">
                {publicHighlights.map((highlight) => (
                  <p key={highlight} className="rounded-2xl bg-slate-950/60 p-3 print:bg-slate-100">
                    {highlight}
                  </p>
                ))}
              </div>
            </Card>

            <Card className="print:border-slate-200 print:bg-white print:shadow-none">
              <h2 className="text-lg font-semibold text-white print:text-slate-900">Shareable Profile Link</h2>
              <p className="mt-3 break-all text-sm text-slate-300 print:text-slate-700">{publicProfileUrl}</p>
              {currentUser?.role === "recruiter" && (
                <div className="no-print mt-4 flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={handleCopyLink}>
                    {copyButtonLabel}
                  </Button>
                  <Button onClick={handleExportPdf}>Export PDF</Button>
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
