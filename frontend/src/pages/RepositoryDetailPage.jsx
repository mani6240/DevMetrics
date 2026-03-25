import { Link, useParams } from "react-router-dom";
import Card from "../components/common/Card";
import { useRepositories } from "../hooks/useRepositories";

export default function RepositoryDetailPage() {
  const { repoId } = useParams();
  const { data: repositories = [], isLoading, isError } = useRepositories();
  const repository = repositories.find((repo) => String(repo._id || repo.githubRepoId || repo.name) === repoId);
  const liveProjectUrl = repository?.demoUrl || repository?.homepageUrl;

  if (isLoading) {
    return (
      <Card>
        <p className="text-sm text-slate-400">Loading repository...</p>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <p className="text-sm text-rose-300">Could not load repository details.</p>
      </Card>
    );
  }

  if (!repository) {
    return (
      <Card>
        <h2 className="text-2xl font-semibold text-white">Repository not found</h2>
        <p className="mt-2 text-slate-400">This project is not available in the current synced repository list.</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">{repository.fullName || repository.name}</h2>
            <p className="mt-2 text-slate-400">{repository.description || "No description available for this repository."}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
              {repository.isPinned ? (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-amber-200">
                  Pinned on profile
                </span>
              ) : null}
              {repository.showOnProfile === false ? (
                <span className="rounded-full border border-slate-700 px-3 py-1 text-slate-300">Hidden from profile</span>
              ) : (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-200">
                  Visible on profile
                </span>
              )}
              {repository.includeInAnalysis === false ? (
                <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-rose-200">
                  Excluded from scoring
                </span>
              ) : (
                <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-sky-200">
                  Included in scoring
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {liveProjectUrl ? (
              <a
                href={liveProjectUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/20"
              >
                Open Demo
              </a>
            ) : null}
            {repository.repoUrl ? (
              <a
                href={repository.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-accent-500/30 bg-accent-500/10 px-4 py-2 text-sm font-medium text-accent-200 transition hover:bg-accent-500/20"
              >
                Open GitHub Repo
              </a>
            ) : null}
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Primary Language</p>
            <p className="mt-2 font-medium text-white">{repository.primaryLanguage || "Unknown"}</p>
          </div>
          <div className="rounded-2xl bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Stars</p>
            <p className="mt-2 font-medium text-white">{repository.stars}</p>
          </div>
          <div className="rounded-2xl bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Forks</p>
            <p className="mt-2 font-medium text-white">{repository.forks}</p>
          </div>
          <div className="rounded-2xl bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Quality</p>
            <p className="mt-2 font-medium text-accent-300">{repository.qualityScore ?? 0}</p>
          </div>
        </div>
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-white">Topics and Languages</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {repository.topics?.map((topic) => (
              <span key={topic} className="rounded-full bg-white/5 px-3 py-1 text-sm text-slate-300">
                {topic}
              </span>
            ))}
            {repository.languages?.map((language) => (
              <span key={language.name} className="rounded-full bg-accent-500/10 px-3 py-1 text-sm text-accent-200">
                {language.name} {language.percentage ? `${language.percentage}%` : ""}
              </span>
            ))}
          </div>
        </div>
      </Card>
      <Card>
        <h3 className="text-lg font-semibold text-white">Project Signals</h3>
        <div className="mt-4 space-y-4 text-sm text-slate-300">
          <p className="rounded-2xl bg-slate-950/60 p-3">Last commit: {repository.lastCommitAt ? new Date(repository.lastCommitAt).toLocaleDateString() : "Unknown"}</p>
          <p className="rounded-2xl bg-slate-950/60 p-3">Contributors: {repository.contributorCount ?? 0}</p>
          <p className="rounded-2xl bg-slate-950/60 p-3">Open issues: {repository.openIssues ?? 0}</p>
          <p className="rounded-2xl bg-slate-950/60 p-3">README: {repository.hasReadme ? "Available" : "Missing"}</p>
          <p className="rounded-2xl bg-slate-950/60 p-3">Homepage: {repository.homepageUrl ? "Configured" : "Not configured"}</p>
          <p className="rounded-2xl bg-slate-950/60 p-3">
            Score inclusion: {repository.includeInAnalysis === false ? "Excluded from developer scoring" : "Included in developer scoring"}
          </p>
        </div>
        <Link className="mt-5 inline-flex rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5" to="/repositories">
          Back to repositories
        </Link>
      </Card>
    </div>
  );
}
