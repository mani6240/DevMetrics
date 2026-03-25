import { useQuery } from "@tanstack/react-query";
import { fetchFeedbackContacts, fetchFeedbackThread, fetchFeedbackThreads } from "../services/feedbackService";

export const useFeedbackThreads = (enabled = true) =>
  useQuery({
    queryKey: ["feedback-threads"],
    queryFn: fetchFeedbackThreads,
    enabled,
    retry: false
  });

export const useFeedbackContacts = (query = "", contactType = "", enabled = true) =>
  useQuery({
    queryKey: ["feedback-contacts", query, contactType],
    queryFn: () => fetchFeedbackContacts(query, contactType),
    enabled,
    retry: false
  });

export const useFeedbackThread = (threadId, enabled = true) =>
  useQuery({
    queryKey: ["feedback-thread", threadId],
    queryFn: () => fetchFeedbackThread(threadId),
    enabled: enabled && Boolean(threadId),
    retry: false
  });
