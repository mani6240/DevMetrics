import axios from "axios";
import { env } from "../../config/env.js";

const githubApi = axios.create({
  baseURL: "https://api.github.com",
  headers: {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  }
});

const authHeaders = (token) =>
  token ? { Authorization: `Bearer ${token}` } : {};

export const githubOAuthUrl = (state) => {
  const params = new URLSearchParams({
    client_id: env.githubClientId,
    redirect_uri: env.githubRedirectUri,
    scope: "read:user user:email repo"
  });

  if (state) {
    params.set("state", state);
  }

  return `https://github.com/login/oauth/authorize?${params.toString()}`;
};

export const exchangeCodeForToken = async (code) => {
  const response = await axios.post(
    "https://github.com/login/oauth/access_token",
    {
      client_id: env.githubClientId,
      client_secret: env.githubClientSecret,
      code,
      redirect_uri: env.githubRedirectUri
    },
    { headers: { Accept: "application/json" } }
  );

  return response.data.access_token;
};

export const fetchGithubProfile = async (token) => {
  const response = await githubApi.get("/user", { headers: authHeaders(token) });
  return response.data;
};

export const fetchUserRepos = async (token, page = 1, perPage = 100) => {
  const response = await githubApi.get("/user/repos", {
    headers: authHeaders(token),
    params: { sort: "updated", per_page: perPage, page }
  });

  return response.data;
};

export const fetchRepoLanguages = async (token, owner, repo) => {
  const response = await githubApi.get(`/repos/${owner}/${repo}/languages`, {
    headers: authHeaders(token)
  });

  return response.data;
};

export const fetchRepoContributors = async (token, owner, repo) => {
  const response = await githubApi.get(`/repos/${owner}/${repo}/contributors`, {
    headers: authHeaders(token)
  });

  return response.data;
};

export const fetchRepoCommitActivity = async (token, owner, repo) => {
  const response = await githubApi.get(`/repos/${owner}/${repo}/stats/commit_activity`, {
    headers: authHeaders(token)
  });

  return response.status === 202 ? [] : response.data;
};

export const fetchRepoContents = async (token, owner, repo, path = "") => {
  const encodedPath = path ? `/${path.split("/").map(encodeURIComponent).join("/")}` : "";
  const response = await githubApi.get(`/repos/${owner}/${repo}/contents${encodedPath}`, {
    headers: authHeaders(token)
  });

  return response.data;
};

export const fetchRepoFileContent = async (token, owner, repo, path) => {
  const response = await fetchRepoContents(token, owner, repo, path);
  if (!response?.content) {
    return "";
  }

  return Buffer.from(response.content.replace(/\n/g, ""), response.encoding || "base64").toString("utf8");
};
