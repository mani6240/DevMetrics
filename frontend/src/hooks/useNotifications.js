import { useQuery } from "@tanstack/react-query";
import { fetchNotifications } from "../services/notificationsService";

export const useNotifications = (enabled = true) =>
  useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
    enabled,
    refetchInterval: enabled ? 30000 : false,
    retry: false
  });
