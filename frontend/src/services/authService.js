import apiClient from "./apiClient";
import { getClientAppUrl } from "../utils/clientUrl";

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
    clientOrigin: getClientAppUrl()
  });
  return data.data.url;
};
