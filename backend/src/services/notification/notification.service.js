import { Notification } from "../../models/Notification.js";

export const createNotification = (payload) => Notification.create(payload);
