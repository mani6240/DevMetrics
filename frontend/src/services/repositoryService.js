import apiClient from "./apiClient";

export const fetchRepositories = async () => {
  const { data } = await apiClient.get("/repositories");
  return data.data;
};

export const updateRepositoryCuration = async (repoId, payload) => {
  const { data } = await apiClient.patch(`/repositories/${repoId}/curation`, payload);
  return data.data;
};
