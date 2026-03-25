export const calculateSkillGrowthScore = (currentWindow = 0, previousWindow = 0) => {
  if (previousWindow <= 0) {
    return currentWindow > 0 ? 100 : 0;
  }

  const growth = ((currentWindow - previousWindow) / previousWindow) * 100;
  return Math.max(Math.min(Math.round(growth + 50), 100), 0);
};
