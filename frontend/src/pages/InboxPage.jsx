import { useQueryClient } from "@tanstack/react-query";
import { MessageSquareMore, PlusCircle, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { useAuth } from "../hooks/useAuth";
import { useFeedbackContacts, useFeedbackThread, useFeedbackThreads } from "../hooks/useFeedback";
import {
  markFeedbackThreadRead,
  replyToFeedbackThread,
  sendDeveloperFeedback,
  sendDeveloperToDeveloperMessage,
  sendRecruiterFeedback
} from "../services/feedbackService";

const STAGE_OPTIONS = [
  { value: "saved", label: "Saved" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "archived", label: "Archived" }
];

const formatDateLabel = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
};

export default function InboxPage() {
  const { user } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedThreadId = searchParams.get("thread") || "";
  const preSelectDeveloper = searchParams.get("selectDeveloper") || location.state?.preSelectDeveloper || "";
  const isRecruiter = user?.role === "recruiter";
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isMarkingRead, setIsMarkingRead] = useState(false);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [contactQuery, setContactQuery] = useState("");
  const [selectedContactId, setSelectedContactId] = useState("");
  const [draftMessage, setDraftMessage] = useState("");
  const [initialStage, setInitialStage] = useState("saved");
  const [isStartingConversation, setIsStartingConversation] = useState(false);
  
  // When pre-selecting a developer, developer should message other developers
  const defaultMessageContactType = isRecruiter ? "developers" : (preSelectDeveloper ? "developers" : "recruiters");
  const [messageContactType, setMessageContactType] = useState(defaultMessageContactType);
  const { data: threads = [], isLoading, isError, error } = useFeedbackThreads(Boolean(user));
  const { data: activeThread, isLoading: isThreadLoading } = useFeedbackThread(
    selectedThreadId,
    Boolean(selectedThreadId)
  );
  const {
    data: contacts = [],
    isLoading: isContactsLoading,
    isError: isContactsError,
    error: contactsError
  } = useFeedbackContacts(contactQuery, isRecruiter ? "" : messageContactType, Boolean(user) && isComposerOpen);

  const selectedContact = useMemo(
    () => contacts.find((contact) => contact.id === selectedContactId) || null,
    [contacts, selectedContactId]
  );

  const feedbackErrorMessage = useMemo(() => {
    if (!error) {
      return "Could not load feedback inbox.";
    }

    const status = error?.response?.status;
    const serverMessage = error?.response?.data?.message;

    if (status === 401) {
      return "Your session expired. Sign in again and reopen the inbox.";
    }

    if (status === 403) {
      return serverMessage || "This account cannot access the feedback inbox.";
    }

    if (status === 404) {
      return "Feedback API is not available yet. Restart the backend and try again.";
    }

    return serverMessage || error.message || "Could not load feedback inbox.";
  }, [error]);

  const contactsErrorMessage = useMemo(() => {
    if (!contactsError) {
      return "";
    }

    return contactsError?.response?.data?.message || contactsError.message || "Could not load available contacts.";
  }, [contactsError]);

  useEffect(() => {
    if (!threads.length || selectedThreadId) {
      return;
    }

    setSearchParams({ thread: threads[0].id });
  }, [selectedThreadId, setSearchParams, threads]);

  // Auto-open composer and search for pre-selected developer
  useEffect(() => {
    if (preSelectDeveloper) {
      setIsComposerOpen(true);
      setContactQuery(preSelectDeveloper);
      // Ensure messageContactType is "developers" when coming from profile
      if (!isRecruiter) {
        setMessageContactType("developers");
      }
    }
  }, [preSelectDeveloper, isRecruiter]);

  // Auto-select developer from contacts when they load
  useEffect(() => {
    if (!preSelectDeveloper || !contacts.length || selectedContactId) {
      return;
    }

    // Try to find exact username match
    const matchedContact = contacts.find((contact) => contact.username === preSelectDeveloper);
    if (matchedContact) {
      setSelectedContactId(matchedContact.id);
      return;
    }
    
    // If only one contact loaded (filtered result), automatically select it
    if (contacts.length === 1) {
      setSelectedContactId(contacts[0].id);
    }
  }, [preSelectDeveloper, contacts, selectedContactId]);

  // Default select first contact if none selected and composer is open (no pre-selection)
  useEffect(() => {
    if (!isComposerOpen || preSelectDeveloper || selectedContactId || contacts.length === 0) {
      return;
    }

    const hasSelection = contacts.some((contact) => contact.id === selectedContactId);
    if (!hasSelection) {
      setSelectedContactId(contacts[0].id);
    }
  }, [contacts, isComposerOpen, selectedContactId, preSelectDeveloper]);

  useEffect(() => {
    if (selectedContact?.stageSnapshot) {
      setInitialStage(selectedContact.stageSnapshot);
      return;
    }

    if (!selectedContact) {
      setInitialStage("saved");
    }
  }, [selectedContact]);

  useEffect(() => {
    const markRead = async () => {
      if (!activeThread?.id || !activeThread.unreadCount || isMarkingRead) {
        return;
      }

      setIsMarkingRead(true);

      try {
        await markFeedbackThreadRead(activeThread.id);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["feedback-threads"] }),
          queryClient.invalidateQueries({ queryKey: ["feedback-thread", activeThread.id] }),
          queryClient.invalidateQueries({ queryKey: ["notifications"] })
        ]);
      } finally {
        setIsMarkingRead(false);
      }
    };

    markRead();
  }, [activeThread, isMarkingRead, queryClient]);

  const refreshInbox = async (threadId = "") => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["feedback-threads"] }),
      queryClient.invalidateQueries({ queryKey: ["feedback-contacts"] }),
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
      threadId ? queryClient.invalidateQueries({ queryKey: ["feedback-thread", threadId] }) : Promise.resolve()
    ]);
  };

  const resetComposer = () => {
    setIsComposerOpen(false);
    setContactQuery("");
    setSelectedContactId("");
    setDraftMessage("");
    setInitialStage("saved");
  };

  const handleStartConversation = async () => {
    const trimmed = draftMessage.trim();
    if (!selectedContactId || !trimmed) {
      return;
    }

    setIsStartingConversation(true);

    try {
      let thread;

      if (selectedContact?.threadId) {
        thread = await replyToFeedbackThread(selectedContact.threadId, { message: trimmed });
      } else if (isRecruiter) {
        thread = await sendRecruiterFeedback(selectedContactId, {
          message: trimmed,
          stage: initialStage || selectedContact?.stageSnapshot || "saved"
        });
      } else if (messageContactType === "developers") {
        thread = await sendDeveloperToDeveloperMessage(selectedContactId, { message: trimmed });
      } else {
        thread = await sendDeveloperFeedback(selectedContactId, { message: trimmed });
      }

      await refreshInbox(thread.id);
      resetComposer();
      setSearchParams({ thread: thread.id });
    } finally {
      setIsStartingConversation(false);
    }
  };

  const handleSend = async () => {
    const trimmed = message.trim();
    if (!trimmed || !selectedThreadId) {
      return;
    }

    setIsSending(true);

    try {
      await replyToFeedbackThread(selectedThreadId, { message: trimmed });
      setMessage("");
      await refreshInbox(selectedThreadId);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading inbox...</p>;
  }

  if (isError) {
    return (
      <Card>
        <h2 className="text-xl font-semibold text-white">Feedback Inbox</h2>
        <p className="mt-3 text-sm text-rose-300">{feedbackErrorMessage}</p>
        <p className="mt-2 text-sm text-slate-400">
          If you just added this feature, restart the backend once and then sign in again.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card className="xl:h-[calc(100vh-10rem)] xl:overflow-hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-200">
              <MessageSquareMore size={18} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Feedback Inbox</h2>
              <p className="mt-1 text-sm text-slate-400">
                {isRecruiter
                  ? "Select a developer and start a real feedback conversation."
                  : "Select a recruiter or another developer to message."}
              </p>
            </div>
          </div>
          <Button variant={isComposerOpen ? "secondary" : "primary"} onClick={() => setIsComposerOpen((value) => !value)}>
            <span className="flex items-center gap-2">
              <PlusCircle size={16} />
              {isComposerOpen ? "Close" : "New"}
            </span>
          </Button>
        </div>

        {isComposerOpen ? (
          <div className="mt-5 rounded-3xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
              {isRecruiter ? "New Feedback Thread" : "New Message"}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              {selectedContact
                ? `You are composing to ${selectedContact.name || selectedContact.username}`
                : isRecruiter
                  ? "Search and select a developer above"
                  : messageContactType === "recruiters"
                    ? "Search and select a recruiter above"
                    : "Search and select a developer above"}
            </p>
          </div>
        ) : null}

        <div className="mt-5 space-y-3 xl:max-h-[calc(100vh-16rem)] xl:overflow-y-auto pr-1">
          {isComposerOpen ? (
            <>
              {isContactsLoading ? (
                <p className="text-sm text-slate-400">Loading contacts...</p>
              ) : isContactsError ? (
                <p className="text-sm text-rose-300">{contactsErrorMessage}</p>
              ) : contacts.length === 0 ? (
                <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                  {isRecruiter
                    ? "No developers match your search. Try searching by name or username."
                    : messageContactType === "recruiters"
                      ? "No recruiters have interacted with you yet."
                      : "No developers found. Try searching by name or username."}
                </div>
              ) : (
                contacts.map((contact) => (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => setSelectedContactId(contact.id)}
                    className={`w-full rounded-3xl border p-4 text-left transition ${
                      contact.id === selectedContactId
                        ? "border-accent-500/40 bg-accent-500/10"
                        : "border-slate-800 bg-slate-950/60 hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-500/10 flex-shrink-0">
                        <span className="text-sm font-semibold text-accent-200">
                          {(contact.name || contact.username)?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-white truncate">
                          {contact.name || contact.username}
                        </p>
                        <p className="mt-1 truncate text-sm text-slate-400">
                          {contact.company ? contact.company : "@" + (contact.username || "user")}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </>
          ) : (
            <>
              {threads.length === 0 ? (
                <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                  {isRecruiter
                    ? "No conversations yet. Start one above or send feedback from a developer profile."
                    : "No conversations yet. Recruiter threads will appear here after someone saves or shortlists you."}
                </div>
              ) : null}

              {threads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setSearchParams({ thread: thread.id })}
                  className={`w-full rounded-3xl border p-4 text-left transition ${
                    thread.id === selectedThreadId
                      ? "border-accent-500/40 bg-accent-500/10"
                      : "border-slate-800 bg-slate-950/60 hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-white">
                        {thread.participant?.name || thread.participant?.username || "Conversation"}
                      </p>
                      <p className="mt-1 truncate text-sm text-slate-400">@{thread.participant?.username || "user"}</p>
                    </div>
                    {thread.unreadCount ? (
                      <span className="rounded-full bg-accent-500/10 px-3 py-1 text-xs text-accent-200">
                        {thread.unreadCount} new
                      </span>
                    ) : null}
                  </div>
                  {thread.stageSnapshot ? (
                    <p className="mt-3 text-xs uppercase tracking-[0.18em] text-slate-500">Stage {thread.stageSnapshot}</p>
                  ) : null}
                  <p className="mt-3 line-clamp-2 text-sm text-slate-300">{thread.lastMessagePreview || "No messages yet."}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.18em] text-slate-500">
                    {formatDateLabel(thread.lastMessageAt || thread.updatedAt)}
                  </p>
                </button>
              ))}
            </>
          )}
        </div>
      </Card>

      <Card className="xl:h-[calc(100vh-10rem)] xl:flex xl:flex-col">
        {isComposerOpen ? (
          <div className="flex h-full flex-col">
            {selectedContact ? (
              <>
                <div className="border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-500/10">
                      <span className="text-lg font-semibold text-accent-200">
                        {(selectedContact.name || selectedContact.username)?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {selectedContact.name || selectedContact.username}
                      </h3>
                      <p className="text-sm text-slate-400">
                        {selectedContact.company ? selectedContact.company : "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-1">
                  {selectedContact.hasThread ? (
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                      <p className="text-sm text-slate-300">
                        💬 You already have an ongoing conversation with this {isRecruiter ? "developer" : messageContactType === "recruiters" ? "recruiter" : "developer"}. Your message will continue in that thread.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                      <p className="text-sm text-slate-300">
                        ✨ Starting a new conversation with{" "}
                        <span className="font-medium text-white">
                          {selectedContact.name || selectedContact.username}
                        </span>
                      </p>
                    </div>
                  )}

                  {isRecruiter && (
                    <div className="rounded-2xl border border-slate-800 bg-accent-500/5 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-3">Hiring Stage</p>
                      <select
                        value={initialStage}
                        onChange={(event) => setInitialStage(event.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 outline-none transition focus:border-accent-500"
                      >
                        {STAGE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-800/80 pt-4">
                  <label className="block mb-3">
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      {isRecruiter ? "Your Feedback" : "Your Message"}
                    </span>
                    <textarea
                      value={draftMessage}
                      onChange={(event) => setDraftMessage(event.target.value)}
                      rows={4}
                      className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
                      placeholder={
                        isRecruiter
                          ? "Share your feedback, what impressed you, areas for improvement..."
                          : messageContactType === "recruiters"
                            ? "Ask questions, clarify details, or respond to their feedback..."
                            : "Ask experienced developers for advice, tips, or recommendations..."
                      }
                    />
                  </label>
                  <div className="flex gap-3">
                    <button
                      onClick={handleStartConversation}
                      disabled={isStartingConversation || !draftMessage.trim()}
                      className="flex-1 rounded-2xl bg-accent-500 px-4 py-3 font-medium text-white transition hover:bg-accent-600 disabled:opacity-50"
                    >
                      {isStartingConversation
                        ? "Sending..."
                        : selectedContact?.hasThread
                          ? "Continue"
                          : "Send Message"}
                    </button>
                    <button
                      onClick={() => setSelectedContactId("")}
                      className="rounded-2xl border border-slate-700 px-4 py-3 font-medium text-slate-300 transition hover:bg-slate-950/50"
                    >
                      Back
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="pb-4">
                  <h3 className="text-xl font-semibold text-white">
                    {isRecruiter ? "New Feedback Conversation" : "New Conversation"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {isRecruiter
                      ? "Select a developer to send feedback"
                      : messageContactType === "recruiters"
                        ? "Select a recruiter to message"
                        : "Select a developer to ask for advice"}
                  </p>
                </div>

                {!isRecruiter && (
                  <div className="mb-4 flex gap-2">
                    <button
                      onClick={() => {
                        setMessageContactType("recruiters");
                        setSelectedContactId("");
                        setContactQuery("");
                      }}
                      className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        messageContactType === "recruiters"
                          ? "bg-accent-500 text-white"
                          : "border border-slate-700 text-slate-300 hover:bg-slate-950/50"
                      }`}
                    >
                      💼 Recruiters
                    </button>
                    <button
                      onClick={() => {
                        setMessageContactType("developers");
                        setSelectedContactId("");
                        setContactQuery("");
                      }}
                      className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        messageContactType === "developers"
                          ? "bg-accent-500 text-white"
                          : "border border-slate-700 text-slate-300 hover:bg-slate-950/50"
                      }`}
                    >
                      💻 Developers
                    </button>
                  </div>
                )}

                <div className="flex-1 flex flex-col overflow-hidden">
                  <label className="block mb-4">
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      {isRecruiter
                        ? "Search Developer"
                        : messageContactType === "recruiters"
                          ? "Search Recruiter"
                          : "Search Developer"}
                    </span>
                    <div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3">
                      <Search size={16} className="text-slate-500" />
                      <input
                        value={contactQuery}
                        onChange={(event) => setContactQuery(event.target.value)}
                        className="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-500"
                        placeholder={
                          isRecruiter
                            ? "Search by name or username"
                            : messageContactType === "recruiters"
                              ? "Search by recruiter name"
                              : "Search by developer name"
                        }
                      />
                    </div>
                  </label>

                  {isContactsLoading ? (
                    <p className="text-sm text-slate-400">Loading contacts...</p>
                  ) : isContactsError ? (
                    <p className="text-sm text-rose-300">{contactsErrorMessage}</p>
                  ) : contacts.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      {isRecruiter
                        ? "No developers found. Try searching by name or username."
                        : messageContactType === "recruiters"
                          ? "No recruiters have interacted with you yet."
                          : "No developers found. Try searching by name or username."}
                    </p>
                  ) : (
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                      {contacts.map((contact) => (
                        <button
                          key={contact.id}
                          onClick={() => setSelectedContactId(contact.id)}
                          className="w-full rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-left transition hover:bg-slate-900 hover:border-slate-700"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-500/10">
                              <span className="text-sm font-semibold text-accent-200">
                                {(contact.name || contact.username)?.[0]?.toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-white truncate">
                                {contact.name || contact.username}
                              </p>
                              {contact.company && (
                                <p className="text-xs text-slate-400 truncate">{contact.company}</p>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ) : !selectedThreadId ? (
          <div className="flex h-full items-center justify-center text-center text-sm text-slate-400">
            <div className="max-w-md">
              <p className="text-base font-medium text-white">Select a conversation or start a new one.</p>
              <p className="mt-2">
                {isRecruiter
                  ? "Use the New button to choose a developer and send structured feedback."
                  : "Use the New button to choose a recruiter and ask follow-up questions about their review."}
              </p>
            </div>
          </div>
        ) : isThreadLoading ? (
          <p className="text-sm text-slate-400">Loading conversation...</p>
        ) : activeThread ? (
          <>
            <div className="border-b border-slate-800/80 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    {activeThread.participant?.name || activeThread.participant?.username}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {isRecruiter ? "Developer feedback conversation" : "Recruiter feedback conversation"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.18em]">
                  {activeThread.stageSnapshot ? (
                    <span className="rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-accent-200">
                      {activeThread.stageSnapshot}
                    </span>
                  ) : null}
                  <span className="rounded-full border border-slate-700 px-3 py-1 text-slate-300">
                    {activeThread.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex-1 space-y-4 overflow-y-auto pr-1">
              {(activeThread.messages || []).map((threadMessage) => {
                const isOwnMessage = threadMessage.senderRole === user?.role;

                return (
                  <div key={threadMessage.id} className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-2xl rounded-3xl px-4 py-3 ${
                        isOwnMessage
                          ? "bg-accent-500 text-white"
                          : "border border-slate-800 bg-slate-950/70 text-slate-200"
                      }`}
                    >
                      <p className="text-xs uppercase tracking-[0.18em] opacity-80">
                        {threadMessage.senderName} | {threadMessage.type}
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-sm">{threadMessage.body}</p>
                      <p className="mt-3 text-[11px] uppercase tracking-[0.16em] opacity-75">
                        {formatDateLabel(threadMessage.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 border-t border-slate-800/80 pt-4">
              <label className="block">
                <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  {isRecruiter ? "Reply to developer" : "Ask a follow-up question"}
                </span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={4}
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
                  placeholder={
                    isRecruiter
                      ? "Clarify feedback, suggest next steps, or answer questions..."
                      : "Ask what to improve, request clarification, or respond to the feedback..."
                  }
                />
              </label>
              <div className="mt-4 flex justify-end">
                <Button disabled={isSending || !message.trim()} onClick={handleSend}>
                  {isSending ? "Sending..." : "Send Message"}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            This feedback conversation is not available.
          </div>
        )}
      </Card>
    </div>
  );
}
