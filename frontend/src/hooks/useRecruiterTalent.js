import { useQuery } from "@tanstack/react-query";
import {
  fetchOutreachTemplates,
  fetchRecruiterSavedSearches,
  fetchSavedRecruiterCandidates,
  searchRecruiterTalent
} from "../services/recruiterService";

export const useRecruiterSearch = (filters) =>
  useQuery({
    queryKey: ["recruiter-search", filters],
    queryFn: () => searchRecruiterTalent(filters),
    retry: false
  });

export const useSavedRecruiterCandidates = (enabled = true) =>
  useQuery({
    queryKey: ["recruiter-saved"],
    queryFn: fetchSavedRecruiterCandidates,
    enabled,
    retry: false
  });

export const useRecruiterSavedSearches = (enabled = true) =>
  useQuery({
    queryKey: ["recruiter-saved-searches"],
    queryFn: fetchRecruiterSavedSearches,
    enabled,
    retry: false
  });

export const useOutreachTemplates = (enabled = true) =>
  useQuery({
    queryKey: ["recruiter-outreach-templates"],
    queryFn: fetchOutreachTemplates,
    enabled,
    retry: false
  });
