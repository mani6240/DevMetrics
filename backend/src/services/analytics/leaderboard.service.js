export const buildLeaderboardScore = ({ commits = 0, stars = 0, forks = 0, repoQuality = 0 }) =>
  commits * 2 + stars * 3 + forks * 2 + repoQuality * 5;
