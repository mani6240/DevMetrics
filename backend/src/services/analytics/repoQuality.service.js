export const calculateRepoQualityScore = (repo) => {
  let documentation = 0;
  let maintainability = 0;
  let activity = 0;
  let community = 0;
  let structure = 0;
  let reliability = 0;

  documentation += repo.hasReadme ? 40 : 0;
  documentation += repo.description ? 20 : 0;
  documentation += repo.hasLicense ? 20 : 0;
  documentation += repo.topics?.length ? 20 : 0;

  maintainability += Math.min(repo.contributorCount * 10, 40);
  maintainability += repo.openIssues < 10 ? 30 : 10;
  maintainability += repo.lastCommitAt ? 30 : 0;

  activity += Math.min(repo.commitCount, 50) * 1.2;
  activity += repo.lastCommitAt ? 40 : 0;

  community += Math.min(repo.stars * 2, 50);
  community += Math.min(repo.forks * 3, 50);

  structure += repo.hasWiki ? 25 : 0;
  structure += repo.hasPages ? 25 : 0;
  structure += repo.hasProjects ? 25 : 0;
  structure += repo.hasDiscussions ? 25 : 0;

  reliability += repo.hasIssues ? 40 : 0;
  reliability += repo.defaultBranch ? 20 : 0;
  reliability += repo.languages?.length ? 40 : 0;

  const score =
    documentation * 0.2 +
    maintainability * 0.2 +
    activity * 0.2 +
    community * 0.15 +
    structure * 0.15 +
    reliability * 0.1;

  return Math.round(Math.min(score, 100));
};
