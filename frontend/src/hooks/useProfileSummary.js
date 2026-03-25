import { useQuery } from "@tanstack/react-query";
import { fetchProfileSummary, fetchPublicProfileSummary } from "../services/profileService";

export const useProfileSummary = () =>
  useQuery({
    queryKey: ["profile-summary"],
    queryFn: fetchProfileSummary,
    retry: false
  });

export const usePublicProfileSummary = (username) =>
  useQuery({
    queryKey: ["public-profile-summary", username],
    queryFn: () => fetchPublicProfileSummary(username),
    enabled: Boolean(username),
    retry: false
  });
