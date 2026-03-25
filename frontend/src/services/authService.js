import apiClient from "./apiClient";

const getClientOrigin = () => (typeof window !== "undefined" ? window.location.origin : "");

export const registerUser = async (payload) => {
  const { data } = await apiClient.post("/auth/register", payload);
  return data.data;
};

export const loginUser = async (payload) => {
  const { data } = await apiClient.post("/auth/login", payload);
  return data.data;
};

export const createGithubConnectUrl = async () => {
  const { data } = await apiClient.post("/auth/github/connect-url", {
    clientOrigin: getClientOrigin()
  });
  return data.data.url;
};
