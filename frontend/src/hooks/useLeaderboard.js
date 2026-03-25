import { useQuery } from "@tanstack/react-query";
import { fetchLeaderboard, fetchMyRank } from "../services/leaderboardService";

export const useLeaderboard = () =>
  useQuery({
    queryKey: ["leaderboard"],
    queryFn: fetchLeaderboard,
    retry: false
  });

export const useMyRank = () =>
  useQuery({
    queryKey: ["leaderboard", "me"],
    queryFn: fetchMyRank,
    retry: false
  });
