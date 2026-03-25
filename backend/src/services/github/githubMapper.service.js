export const mapLanguages = (languages = {}) => {
  const total = Object.values(languages).reduce((sum, value) => sum + value, 0);

  return Object.entries(languages).map(([name, bytes]) => ({
    name,
    bytes,
    percentage: total ? Number(((bytes / total) * 100).toFixed(2)) : 0
  }));
};

export const mapRepository = (repo, languages, contributors) => ({
  githubRepoId: repo.id,
  name: repo.name,
  fullName: repo.full_name,
  description: repo.description,
  private: repo.private,
  defaultBranch: repo.default_branch,
  primaryLanguage: repo.language,
  languages,
  topics: repo.topics || [],
  stars: repo.stargazers_count,
  forks: repo.forks_count,
  watchers: repo.watchers_count,
  openIssues: repo.open_issues_count,
  size: repo.size,
  repoUrl: repo.html_url,
  homepageUrl: repo.homepage,
  hasReadme: true,
  hasLicense: Boolean(repo.license),
  hasWiki: repo.has_wiki,
  hasPages: repo.has_pages,
  hasIssues: repo.has_issues,
  hasProjects: repo.has_projects,
  hasDiscussions: repo.has_discussions || false,
  commitCount: 0,
  contributorCount: contributors.length,
  lastCommitAt: repo.pushed_at,
  archived: repo.archived
});
