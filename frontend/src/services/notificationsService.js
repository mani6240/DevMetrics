import apiClient from "./apiClient";

export const fetchNotifications = async () => {
  const { data } = await apiClient.get("/notifications");
  return (data.data || []).map((item) => ({
    id: item.id || item._id,
    type: item.type,
    title: item.title,
    message: item.message,
    read: Boolean(item.read),
    meta: item.meta || {},
    createdAt: item.createdAt,
    actionHref: item.meta?.threadId ? `/inbox?thread=${item.meta.threadId}` : "",
    actionLabel: item.meta?.threadId ? "Open Inbox" : ""
  }));
};

export const markNotificationRead = async (notificationId) => {
  const { data } = await apiClient.patch(`/notifications/${notificationId}/read`);
  return data.data;
};

export const markAllNotificationsRead = async () => {
  const { data } = await apiClient.patch("/notifications/read-all");
  return data.data;
};
