import { useQuery } from "@tanstack/react-query";
import { fetchRepositories } from "../services/repositoryService";

export const useRepositories = () =>
  useQuery({
    queryKey: ["repositories"],
    queryFn: fetchRepositories,
    retry: false
  });
