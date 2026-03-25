export const calculateDeveloperScore = ({
  totalCommits = 0,
  consistencyScore = 0,
  repoQualityAverage = 0,
  collaborationScore = 0,
  languageDiversityScore = 0,
  communityImpactScore = 0,
  skillGrowthScore = 0
}) => {
  const commitScore = Math.min(totalCommits / 10, 100);

  const score =
    commitScore * 0.25 +
    consistencyScore * 0.15 +
    repoQualityAverage * 0.2 +
    collaborationScore * 0.1 +
    languageDiversityScore * 0.1 +
    communityImpactScore * 0.1 +
    skillGrowthScore * 0.1;

  return Math.round(Math.min(score, 100));
};
