import { useQuery } from "@tanstack/react-query";
import {
  fetchContributionHeatmap,
  fetchDashboard,
  fetchLanguageUsage,
  fetchRepoQuality,
  fetchSkillGrowth,
  fetchAchievements
} from "../services/analyticsService";

export const useDashboard = () =>
  useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboard,
    retry: false
  });

export const useSkillGrowth = () =>
  useQuery({
    queryKey: ["skill-growth"],
    queryFn: fetchSkillGrowth,
    retry: false
  });

export const useLanguageUsage = () =>
  useQuery({
    queryKey: ["language-usage"],
    queryFn: fetchLanguageUsage,
    retry: false
  });

export const useContributionHeatmap = () =>
  useQuery({
    queryKey: ["contribution-heatmap"],
    queryFn: fetchContributionHeatmap,
    retry: false
  });

export const useRepoQuality = () =>
  useQuery({
    queryKey: ["repo-quality"],
    queryFn: fetchRepoQuality,
    retry: false
  });

export const useAchievements = () =>
  useQuery({
    queryKey: ["achievements"],
    queryFn: fetchAchievements,
    retry: false
  });
