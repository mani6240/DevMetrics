import NotificationList from "../components/notifications/NotificationList";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNotifications } from "../hooks/useNotifications";
import {
  markAllNotificationsRead as markAllNotificationsReadRequest,
  markNotificationRead as markNotificationReadRequest
} from "../services/notificationsService";

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const { data: notifications = [], isLoading, isError } = useNotifications();
  const [markingId, setMarkingId] = useState("");
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const refreshNotifications = async () => {
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const handleMarkRead = async (notificationId) => {
    setMarkingId(notificationId);

    try {
      await markNotificationReadRequest(notificationId);
      await refreshNotifications();
    } finally {
      setMarkingId("");
    }
  };

  const handleMarkAllRead = async () => {
    setIsMarkingAll(true);

    try {
      await markAllNotificationsReadRequest();
      await refreshNotifications();
    } finally {
      setIsMarkingAll(false);
    }
  };

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading notifications...</p>;
  }

  if (isError) {
    return <p className="text-sm text-rose-300">Could not load notifications.</p>;
  }

  return (
    <NotificationList
      items={notifications}
      onMarkRead={handleMarkRead}
      onMarkAllRead={handleMarkAllRead}
      isMarkingId={markingId}
      isMarkingAll={isMarkingAll}
    />
  );
}
