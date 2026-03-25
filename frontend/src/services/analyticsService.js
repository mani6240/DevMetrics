import apiClient from "./apiClient";

export const fetchDashboard = async () => {
  const { data } = await apiClient.get("/analytics/dashboard");
  return data.data;
};

export const fetchSkillGrowth = async () => {
  const { data } = await apiClient.get("/analytics/skill-growth");
  return data.data;
};

export const fetchLanguageUsage = async () => {
  const { data } = await apiClient.get("/analytics/language-usage");
  return data.data;
};

export const fetchContributionHeatmap = async () => {
  const { data } = await apiClient.get("/analytics/contribution-heatmap");
  return data.data;
};

export const fetchRepoQuality = async () => {
  const { data } = await apiClient.get("/analytics/repo-quality");
  return data.data;
};

export const fetchAchievements = async () => {
  const { data } = await apiClient.get("/analytics/achievements");
  return data.data;
};
