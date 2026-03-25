import { useState, useEffect } from "react";
import { Eye, EyeOff, Code2, Loader } from "lucide-react";
import Card from "../common/Card";
import apiClient from "../../services/apiClient";

export default function RepositoryVisibilityManager() {
  const [repositories, setRepositories] = useState([]);
  const [hiddenRepos, setHiddenRepos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchRepositories();
    fetchUser();
  }, []);

  const fetchRepositories = async () => {
    try {
      setIsLoading(true);
      const { data } = await apiClient.get("/repositories");
      // Deduplicate repositories by githubRepoId or _id
      const uniqueRepos = (data?.data || []).reduce((unique, repo) => {
        const repoIdentifier = repo.githubRepoId || repo._id;
        if (!unique.some(r => (r.githubRepoId || r._id) === repoIdentifier)) {
          unique.push(repo);
        }
        return unique;
      }, []);
      setRepositories(uniqueRepos);
    } catch (error) {
      console.error("Failed to fetch repositories", error);
      setMessage("Failed to load repositories");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      const { data } = await apiClient.get("/users/me");
      setHiddenRepos(data?.data?.hiddenRepositories || []);
    } catch (error) {
      console.error("Failed to fetch user data", error);
    }
  };

  const toggleRepositoryVisibility = async (repoId, currentlyHidden) => {
    try {
      setIsUpdating((prev) => ({ ...prev, [repoId]: true }));
      const hidden = !currentlyHidden;

      await apiClient.patch(`/users/repository/${repoId}/visibility`, { hidden });

      if (hidden) {
        setHiddenRepos((prev) => [...prev, repoId]);
      } else {
        setHiddenRepos((prev) => prev.filter((id) => id !== repoId));
      }

      setMessage("Repository visibility updated!");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update repository visibility");
    } finally {
      setIsUpdating((prev) => ({ ...prev, [repoId]: false }));
    }
  };

  if (isLoading) {
    return (
      <Card className="col-span-full">
        <div className="flex items-center justify-center py-8">
          <Loader size={24} className="animate-spin text-accent-400" />
          <p className="ml-2 text-slate-300">Loading repositories...</p>
        </div>
      </Card>
    );
  }

  if (repositories.length === 0) {
    return (
      <Card className="col-span-full border-dashed border-2 border-slate-600">
        <div className="text-center py-8">
          <Code2 size={32} className="mx-auto text-slate-400 mb-2" />
          <p className="text-slate-400">No repositories to manage</p>
          <p className="text-sm text-slate-500 mt-2">Connect GitHub to sync your repositories</p>
        </div>
      </Card>
    );
  }

  const visibleRepos = repositories.filter((repo) => !hiddenRepos.includes(repo._id));
  const hidden_repos = repositories.filter((repo) => hiddenRepos.includes(repo._id));

  return (
    <Card className="col-span-full">
      <div className="flex items-center gap-2 mb-6">
        <Code2 size={20} className="text-accent-400" />
        <h3 className="text-lg font-semibold text-white">Repository Visibility</h3>
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded ${message.includes("updated") ? "bg-green-500/20 text-green-300" : "bg-rose-500/20 text-rose-300"}`}>
          <p className="text-sm">{message}</p>
        </div>
      )}

      <div className="space-y-4">
        {/* Visible Repositories */}
        {visibleRepos.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Eye size={16} />
              Visible Repositories ({visibleRepos.length})
            </h4>
            <div className="space-y-2">
              {visibleRepos.map((repo) => (
                <div
                  key={repo._id}
                  className="flex items-center justify-between p-3 bg-slate-700/20 rounded-lg hover:bg-slate-700/40 transition"
                >
                  <div className="flex-1 min-w-0">
                    <a
                      href={repo.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-accent-400 hover:text-accent-300 truncate block"
                    >
                      {repo.name}
                    </a>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{repo.description}</p>
                  </div>
                  <button
                    onClick={() => toggleRepositoryVisibility(repo._id, false)}
                    disabled={isUpdating[repo._id]}
                    className="ml-3 p-2 hover:bg-slate-600/50 rounded transition disabled:opacity-50"
                    title="Hide repository from profile"
                  >
                    <Eye size={18} className="text-accent-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hidden Repositories */}
        {hidden_repos.length > 0 && (
          <div className="pt-4 border-t border-slate-700">
            <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <EyeOff size={16} />
              Hidden Repositories ({hidden_repos.length})
            </h4>
            <div className="space-y-2">
              {hidden_repos.map((repo) => (
                <div
                  key={repo._id}
                  className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg opacity-60 hover:opacity-100 hover:bg-slate-800/80 transition"
                >
                  <div className="flex-1 min-w-0">
                    <a
                      href={repo.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-slate-500 hover:text-slate-300 truncate block"
                    >
                      {repo.name}
                    </a>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{repo.description}</p>
                  </div>
                  <button
                    onClick={() => toggleRepositoryVisibility(repo._id, true)}
                    disabled={isUpdating[repo._id]}
                    className="ml-3 p-2 hover:bg-slate-700/50 rounded transition disabled:opacity-50"
                    title="Show repository on profile"
                  >
                    <EyeOff size={18} className="text-slate-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-sky-500/10 border border-sky-500/30 rounded-lg">
        <p className="text-sm text-sky-200">
          💡 <strong>Tip:</strong> Hide experimental or private repositories from your public profile while keeping them in your analytics.
        </p>
      </div>
    </Card>
  );
}
