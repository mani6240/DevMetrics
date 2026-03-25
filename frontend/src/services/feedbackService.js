import apiClient from "./apiClient";

const mapParticipant = (participant) =>
  participant
    ? {
        id: participant.id || participant._id,
        username: participant.username,
        name: participant.name || participant.username,
        avatarUrl: participant.avatarUrl || null,
        company: participant.company || "",
        role: participant.role || ""
      }
    : null;

const mapMessage = (message) => ({
  id: message.id || message._id,
  senderId: message.senderId,
  senderName: message.senderName || message.senderUsername || "User",
  senderUsername: message.senderUsername || "",
  senderRole: message.senderRole,
  type: message.type,
  body: message.body,
  createdAt: message.createdAt
});

const mapThread = (thread) => ({
  id: thread.id || thread._id,
  status: thread.status || "open",
  stageSnapshot: thread.stageSnapshot || "",
  unreadCount: Number(thread.unreadCount || 0),
  updatedAt: thread.updatedAt,
  lastMessageAt: thread.lastMessageAt,
  lastMessagePreview: thread.lastMessagePreview || "",
  lastMessageType: thread.lastMessageType || "",
  participant: mapParticipant(thread.participant),
  recruiter: mapParticipant(thread.recruiter),
  developer: mapParticipant(thread.developer),
  messages: (thread.messages || []).map(mapMessage)
});

const mapContact = (contact) => ({
  id: contact.id || contact._id,
  username: contact.username,
  name: contact.name || contact.username,
  avatarUrl: contact.avatarUrl || null,
  company: contact.company || "",
  role: contact.role || "",
  threadId: contact.threadId || "",
  stageSnapshot: contact.stageSnapshot || "",
  lastMessageAt: contact.lastMessageAt || null,
  lastMessagePreview: contact.lastMessagePreview || "",
  hasThread: Boolean(contact.hasThread || contact.threadId)
});

export const fetchFeedbackThreads = async () => {
  const { data } = await apiClient.get("/feedback");
  return (data.data || []).map(mapThread);
};

export const fetchFeedbackContacts = async (query = "", contactType = "") => {
  const params = {};
  if (query.trim()) {
    params.q = query.trim();
  }
  if (contactType) {
    params.type = contactType;
  }
  const { data } = await apiClient.get("/feedback/contacts", { params });
  return (data.data || []).map(mapContact);
};

export const fetchFeedbackThread = async (threadId) => {
  const { data } = await apiClient.get(`/feedback/${threadId}`);
  return mapThread(data.data);
};

export const sendRecruiterFeedback = async (developerId, payload) => {
  const { data } = await apiClient.post(`/feedback/recruiter/${developerId}`, payload);
  return mapThread(data.data);
};

export const sendDeveloperFeedback = async (recruiterId, payload) => {
  const { data } = await apiClient.post(`/feedback/developer/${recruiterId}`, payload);
  return mapThread(data.data);
};

export const sendDeveloperToDeveloperMessage = async (developerId, payload) => {
  const { data } = await apiClient.post(`/feedback/developer-to-developer/${developerId}`, payload);
  return mapThread(data.data);
};

export const replyToFeedbackThread = async (threadId, payload) => {
  const { data } = await apiClient.post(`/feedback/${threadId}/reply`, payload);
  return mapThread(data.data);
};

export const markFeedbackThreadRead = async (threadId) => {
  const { data } = await apiClient.patch(`/feedback/${threadId}/read`);
  return mapThread(data.data);
};
