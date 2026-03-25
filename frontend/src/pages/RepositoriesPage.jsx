import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useState } from "react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { useAuth } from "../hooks/useAuth";
import { useRepositories } from "../hooks/useRepositories";
import { updateRepositoryCuration } from "../services/repositoryService";

export default function RepositoriesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: repositories = [], isLoading, isError } = useRepositories();
  const [savingIds, setSavingIds] = useState({});
  const [curationError, setCurationError] = useState("");

  const refreshCuratedViews = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["repositories"] }),
      queryClient.invalidateQueries({ queryKey: ["profile-summary"] }),
      queryClient.invalidateQueries({ queryKey: ["public-profile-summary", user?.username] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
      queryClient.invalidateQueries({ queryKey: ["leaderboard", "me"] }),
      queryClient.invalidateQueries({ queryKey: ["language-usage"] }),
      queryClient.invalidateQueries({ queryKey: ["contribution-heatmap"] }),
      queryClient.invalidateQueries({ queryKey: ["repo-quality"] })
    ]);
  };

  // Deduplicate repositories by githubRepoId
  const deduplicatedRepositories = repositories.reduce((unique, repo) => {
    const repoIdentifier = repo.githubRepoId || repo._id || repo.name;
    if (!unique.some(r => (r.githubRepoId || r._id || r.name) === repoIdentifier)) {
      unique.push(repo);
    }
    return unique;
  }, []);

  const handleCurationUpdate = async (repo, payload) => {
    const repoId = repo._id || repo.githubRepoId || repo.name;
    setCurationError("");
    setSavingIds((current) => ({
      ...current,
      [repoId]: true
    }));

    try {
      await updateRepositoryCuration(repoId, payload);
      await refreshCuratedViews();
    } catch (error) {
      setCurationError(error.response?.data?.message || "Could not update repository curation right now.");
    } finally {
      setSavingIds((current) => ({
        ...current,
        [repoId]: false
      }));
    }
  };

  return (
    <Card>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Repository Analytics</h2>
          <p className="text-sm text-slate-400">
            Inspect project health, impact, and control which repositories shape your public profile and developer score.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="rounded-full bg-white/5 px-3 py-2 text-slate-300">Pin up to 3</span>
          <span className="rounded-full bg-white/5 px-3 py-2 text-slate-300">Hide from public profile</span>
          <span className="rounded-full bg-white/5 px-3 py-2 text-slate-300">Exclude from scoring</span>
        </div>
      </div>
      {curationError ? <p className="mb-4 text-sm text-rose-300">{curationError}</p> : null}
      {isLoading ? <p className="text-sm text-slate-400">Loading repositories...</p> : null}
      {isError ? (
        <p className="text-sm text-rose-300">Could not load repositories. Sync GitHub and verify backend login state.</p>
      ) : null}
      {!isLoading && !isError && deduplicatedRepositories.length === 0 ? (
        <p className="text-sm text-slate-400">No synced repositories yet. Connect GitHub and run a sync to see actual projects here.</p>
      ) : null}
      <div className="space-y-3">
        {deduplicatedRepositories.map((repo) => {
          const repoId = repo._id || repo.githubRepoId || repo.name;

          return (
            <div key={repoId} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <Link to={`/repositories/${repoId}`} className="font-semibold text-white transition hover:text-accent-300">
                    {repo.name}
                  </Link>
                  <p className="mt-1 text-sm text-slate-400">{repo.description || "No repository description added yet."}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                    <span className="rounded-full bg-white/5 px-3 py-1">{repo.primaryLanguage || "Unknown language"}</span>
                    {repo.isPinned ? (
                      <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-amber-200">
                        Pinned
                      </span>
                    ) : null}
                    {repo.showOnProfile === false ? (
                      <span className="rounded-full border border-slate-700 px-3 py-1 text-slate-300">Hidden from profile</span>
                    ) : (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-200">
                        Visible on profile
                      </span>
                    )}
                    {repo.includeInAnalysis === false ? (
                      <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-rose-200">
                        Excluded from scoring
                      </span>
                    ) : (
                      <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-sky-200">
                        Included in scoring
                      </span>
                    )}
                    {repo.topics?.slice(0, 3).map((topic) => (
                      <span key={topic} className="rounded-full bg-white/5 px-3 py-1">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
                  <span>Stars {repo.stars}</span>
                  <span>Forks {repo.forks}</span>
                  <span>Issues {repo.openIssues}</span>
                  <span className="rounded-full bg-accent-500/10 px-3 py-1 text-accent-300">Quality {repo.qualityScore ?? 0}</span>
                  {repo.demoUrl || repo.homepageUrl ? (
                    <a
                      href={repo.demoUrl || repo.homepageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-200 transition hover:bg-emerald-500/20"
                    >
                      Open Demo
                    </a>
                  ) : null}
                  {repo.repoUrl ? (
                    <a
                      href={repo.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-accent-200 transition hover:bg-accent-500/20"
                    >
                      Open GitHub
                    </a>
                  ) : null}
                  <Button
                    variant={repo.isPinned ? "secondary" : "ghost"}
                    disabled={Boolean(savingIds[repoId])}
                    onClick={() =>
                      handleCurationUpdate(repo, {
                        isPinned: !repo.isPinned
                      })
                    }
                  >
                    {Boolean(savingIds[repoId]) ? "Saving..." : repo.isPinned ? "Unpin" : "Pin"}
                  </Button>
                  <Button
                    variant={repo.showOnProfile === false ? "secondary" : "ghost"}
                    disabled={Boolean(savingIds[repoId])}
                    onClick={() =>
                      handleCurationUpdate(repo, {
                        showOnProfile: repo.showOnProfile === false
                      })
                    }
                  >
                    {Boolean(savingIds[repoId])
                      ? "Saving..."
                      : repo.showOnProfile === false
                        ? "Show on Profile"
                        : "Hide from Profile"}
                  </Button>
                  <Button
                    variant={repo.includeInAnalysis === false ? "secondary" : "ghost"}
                    disabled={Boolean(savingIds[repoId])}
                    onClick={() =>
                      handleCurationUpdate(repo, {
                        includeInAnalysis: repo.includeInAnalysis === false
                      })
                    }
                  >
                    {Boolean(savingIds[repoId])
                      ? "Saving..."
                      : repo.includeInAnalysis === false
                        ? "Include in Scoring"
                        : "Exclude from Scoring"}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
