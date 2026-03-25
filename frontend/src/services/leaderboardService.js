import apiClient from "./apiClient";

export const fetchLeaderboard = async () => {
  const { data } = await apiClient.get("/leaderboard");
  return data.data;
};

export const fetchMyRank = async () => {
  const { data } = await apiClient.get("/leaderboard/me");
  return data.data;
};
