import apiClient from "./apiClient";

export const fetchProfileSummary = async () => {
  const { data } = await apiClient.get("/analytics/profile-summary");
  return data.data;
};

export const fetchPublicProfileSummary = async (username) => {
  const { data } = await apiClient.get(`/users/${username}/public-profile`);
  return data.data;
};
