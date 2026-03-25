import { Notification } from "../../models/Notification.js";

export const createNotification = async ({ userId, type, title, message, meta = {} }) => {
  if (!userId || !type || !title || !message) {
    return null;
  }

  return Notification.create({
    userId,
    type,
    title,
    message,
    meta
  });
};
