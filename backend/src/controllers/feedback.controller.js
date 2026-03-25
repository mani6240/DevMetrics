import { FeedbackThread } from "../models/FeedbackThread.js";
import { SavedProfile } from "../models/SavedProfile.js";
import { User } from "../models/User.js";
import { createNotification } from "../services/notifications/notification.service.js";
import { fail, ok } from "../utils/response.js";

const FEEDBACK_STAGE_VALUES = ["saved", "shortlisted", "interview", "offer", "archived"];
const FEEDBACK_POPULATE = [
  { path: "recruiterId", select: "username name avatarUrl role company" },
  { path: "developerId", select: "username name avatarUrl role company" },
  { path: "messages.senderId", select: "username name avatarUrl role company" }
];
const FEEDBACK_USER_SELECT = "username name avatarUrl role company visibility";

const getParticipantForUser = (thread, role) =>
  role === "recruiter" ? thread.developerId : thread.recruiterId;

const getUnreadCountForUser = (thread, role) =>
  role === "recruiter" ? thread.unreadByRecruiter || 0 : thread.unreadByDeveloper || 0;

const mapMessage = (message) => ({
  id: message._id,
  senderId: message.senderId?._id || message.senderId,
  senderName: message.senderId?.name || message.senderId?.username || "User",
  senderUsername: message.senderId?.username || "",
  senderRole: message.senderRole,
  type: message.type,
  body: message.body,
  createdAt: message.createdAt
});

const mapThreadSummary = (thread, role) => {
  const participant = getParticipantForUser(thread, role);
  const lastMessage = thread.messages[thread.messages.length - 1];

  return {
    id: thread._id,
    status: thread.status,
    stageSnapshot: thread.stageSnapshot || "",
    unreadCount: getUnreadCountForUser(thread, role),
    updatedAt: thread.updatedAt,
    lastMessageAt: thread.lastMessageAt || thread.updatedAt,
    lastMessagePreview: lastMessage?.body || "",
    lastMessageType: lastMessage?.type || "",
    participant: participant
      ? {
          id: participant._id,
          username: participant.username,
          name: participant.name || participant.username,
          avatarUrl: participant.avatarUrl || null,
          company: participant.company || "",
          role: participant.role
        }
      : null
  };
};

const mapThreadDetail = (thread, role) => ({
  ...mapThreadSummary(thread, role),
  recruiter: thread.recruiterId
    ? {
        id: thread.recruiterId._id,
        username: thread.recruiterId.username,
        name: thread.recruiterId.name || thread.recruiterId.username,
        avatarUrl: thread.recruiterId.avatarUrl || null,
        company: thread.recruiterId.company || ""
      }
    : null,
  developer: thread.developerId
    ? {
        id: thread.developerId._id,
        username: thread.developerId.username,
        name: thread.developerId.name || thread.developerId.username,
        avatarUrl: thread.developerId.avatarUrl || null,
        company: thread.developerId.company || ""
      }
    : null,
  messages: (thread.messages || []).map(mapMessage)
});

const mapFeedbackContact = ({ participant, thread = null, stageSnapshot = "" }) => {
  if (!participant) {
    return null;
  }

  const lastMessage = thread?.messages?.[thread.messages.length - 1];

  return {
    id: participant._id,
    username: participant.username,
    name: participant.name || participant.username,
    avatarUrl: participant.avatarUrl || null,
    company: participant.company || "",
    role: participant.role || "",
    threadId: thread?._id || "",
    stageSnapshot: stageSnapshot || thread?.stageSnapshot || "",
    lastMessageAt: thread?.lastMessageAt || thread?.updatedAt || null,
    lastMessagePreview: lastMessage?.body || "",
    hasThread: Boolean(thread)
  };
};

const buildRecruiterContactQuery = (q = "") => {
  const query = {
    role: "developer",
    "visibility.profilePublic": true,
    "visibility.showRecruiterAccess": true
  };
  const trimmed = q.trim();

  if (!trimmed) {
    return query;
  }

  query.$or = [
    { username: { $regex: trimmed, $options: "i" } },
    { name: { $regex: trimmed, $options: "i" } },
    { bio: { $regex: trimmed, $options: "i" } },
    { company: { $regex: trimmed, $options: "i" } }
  ];

  return query;
};

const matchesContactQuery = (participant, q = "") => {
  const trimmed = q.trim().toLowerCase();
  if (!trimmed) {
    return true;
  }

  return [participant.username, participant.name, participant.company].some((value) =>
    String(value || "")
      .toLowerCase()
      .includes(trimmed)
  );
};

const getFeedbackContactsForRecruiter = async (recruiterId, q = "") => {
  const [threads, savedProfiles, searchedDevelopers] = await Promise.all([
    FeedbackThread.find({ recruiterId }).populate([{ path: "developerId", select: FEEDBACK_USER_SELECT }]),
    SavedProfile.find({ recruiterId })
      .sort({ updatedAt: -1 })
      .populate("developerId", FEEDBACK_USER_SELECT),
    q.trim()
      ? User.find(buildRecruiterContactQuery(q))
          .select(FEEDBACK_USER_SELECT)
          .sort({ "stats.developerScore": -1 })
          .limit(20)
      : Promise.resolve([])
  ]);

  const threadMap = new Map();
  threads.forEach((thread) => {
    if (thread.developerId?._id) {
      threadMap.set(String(thread.developerId._id), thread);
    }
  });

  const savedProfileMap = new Map();
  savedProfiles.forEach((savedProfile) => {
    if (savedProfile.developerId?._id) {
      savedProfileMap.set(String(savedProfile.developerId._id), savedProfile);
    }
  });

  const contactMap = new Map();

  const addContact = (participant, stageSnapshot = "") => {
    if (!participant?._id) {
      return;
    }

    contactMap.set(
      String(participant._id),
      mapFeedbackContact({
        participant,
        thread: threadMap.get(String(participant._id)) || null,
        stageSnapshot
      })
    );
  };

  if (q.trim()) {
    searchedDevelopers.forEach((developer) => {
      addContact(developer, savedProfileMap.get(String(developer._id))?.stage || "");
    });
  } else {
    savedProfiles.forEach((savedProfile) => addContact(savedProfile.developerId, savedProfile.stage));
    threads.forEach((thread) => addContact(thread.developerId, savedProfileMap.get(String(thread.developerId?._id))?.stage || ""));
  }

  return Array.from(contactMap.values()).filter(Boolean);
};

const getFeedbackContactsForDeveloper = async (developerId, q = "") => {
  const [threads, savedProfiles] = await Promise.all([
    FeedbackThread.find({ developerId }).populate([{ path: "recruiterId", select: FEEDBACK_USER_SELECT }]),
    SavedProfile.find({ developerId }).sort({ updatedAt: -1 }).populate("recruiterId", FEEDBACK_USER_SELECT)
  ]);

  const threadMap = new Map();
  threads.forEach((thread) => {
    if (thread.recruiterId?._id) {
      threadMap.set(String(thread.recruiterId._id), thread);
    }
  });

  const contactMap = new Map();

  savedProfiles.forEach((savedProfile) => {
    if (!savedProfile.recruiterId?._id) {
      return;
    }

    const recruiter = savedProfile.recruiterId;
    if (!matchesContactQuery(recruiter, q)) {
      return;
    }

    contactMap.set(
      String(recruiter._id),
      mapFeedbackContact({
        participant: recruiter,
        thread: threadMap.get(String(recruiter._id)) || null,
        stageSnapshot: savedProfile.stage
      })
    );
  });

  threads.forEach((thread) => {
    const recruiter = thread.recruiterId;
    if (!recruiter?._id || !matchesContactQuery(recruiter, q)) {
      return;
    }

    const existing = contactMap.get(String(recruiter._id));
    contactMap.set(
      String(recruiter._id),
      existing ||
        mapFeedbackContact({
          participant: recruiter,
          thread,
          stageSnapshot: thread.stageSnapshot || ""
        })
    );
  });

  return Array.from(contactMap.values()).filter(Boolean);
};

const getFeedbackContactsForDeveloperToDeveloper = async (developerId, q = "") => {
  const query = {
    role: "developer",
    "visibility.profilePublic": true,
    _id: { $ne: developerId }
  };

  if (q.trim()) {
    query.$or = [
      { username: { $regex: q.trim(), $options: "i" } },
      { name: { $regex: q.trim(), $options: "i" } },
      { bio: { $regex: q.trim(), $options: "i" } },
      { company: { $regex: q.trim(), $options: "i" } }
    ];
  }

  const [threads, developers] = await Promise.all([
    FeedbackThread.find({ developerId }).populate([{ path: "developerId", select: FEEDBACK_USER_SELECT }]),
    q.trim()
      ? User.find(query).select(FEEDBACK_USER_SELECT).sort({ "stats.developerScore": -1 }).limit(20)
      : Promise.resolve([])
  ]);

  const threadMap = new Map();
  threads.forEach((thread) => {
    if (thread.developerId?._id) {
      threadMap.set(String(thread.developerId._id), thread);
    }
  });

  const contactMap = new Map();

  developers.forEach((developer) => {
    if (String(developer._id) === String(developerId)) {
      return;
    }
    contactMap.set(String(developer._id), mapFeedbackContact({
      participant: developer,
      thread: threadMap.get(String(developer._id)) || null,
      stageSnapshot: ""
    }));
  });

  return Array.from(contactMap.values()).filter(Boolean);
};

const findAuthorizedThread = async (threadId, user) => {
  const roleQuery =
    user.role === "recruiter"
      ? { recruiterId: user.id }
      : user.role === "developer"
        ? { developerId: user.id }
        : null;

  if (!roleQuery) {
    return null;
  }

  return FeedbackThread.findOne({ _id: threadId, ...roleQuery }).populate(FEEDBACK_POPULATE);
};

export const getFeedbackContacts = async (req, res, next) => {
  try {
    const contactType = req.query.type || "recruiters";
    const query = req.query.q || "";

    if (req.user.role === "recruiter") {
      const contacts = await getFeedbackContactsForRecruiter(req.user.id, query);
      return ok(res, contacts);
    }

    if (req.user.role === "developer") {
      if (contactType === "developers") {
        const contacts = await getFeedbackContactsForDeveloperToDeveloper(req.user.id, query);
        return ok(res, contacts);
      } else {
        const contacts = await getFeedbackContactsForDeveloper(req.user.id, query);
        return ok(res, contacts);
      }
    }

    return fail(res, 403, "Only recruiters and developers can access feedback contacts.");
  } catch (error) {
    next(error);
  }
};

export const getFeedbackThreads = async (req, res, next) => {
  try {
    const roleQuery =
      req.user.role === "recruiter"
        ? { recruiterId: req.user.id }
        : req.user.role === "developer"
          ? { developerId: req.user.id }
          : null;

    if (!roleQuery) {
      return fail(res, 403, "Only recruiters and developers can access feedback inbox.");
    }

    const threads = await FeedbackThread.find(roleQuery)
      .sort({ lastMessageAt: -1, updatedAt: -1 })
      .populate(FEEDBACK_POPULATE);

    ok(res, threads.map((thread) => mapThreadSummary(thread, req.user.role)));
  } catch (error) {
    next(error);
  }
};

export const getFeedbackThread = async (req, res, next) => {
  try {
    const thread = await findAuthorizedThread(req.params.threadId, req.user);

    if (!thread) {
      return fail(res, 404, "Feedback thread not found");
    }

    ok(res, mapThreadDetail(thread, req.user.role));
  } catch (error) {
    next(error);
  }
};

export const createRecruiterFeedback = async (req, res, next) => {
  try {
    const message = req.body?.message?.trim();
    const stageSnapshot = FEEDBACK_STAGE_VALUES.includes(req.body?.stage) ? req.body.stage : "";

    if (!message) {
      return fail(res, 400, "Feedback message is required.");
    }

    const developer = await User.findOne({ _id: req.params.developerId, role: "developer" }).select(
      "username name"
    );

    if (!developer) {
      return fail(res, 404, "Developer not found.");
    }

    const messageEntry = {
      senderId: req.user.id,
      senderRole: "recruiter",
      type: "feedback",
      body: message,
      createdAt: new Date()
    };

    const thread = await FeedbackThread.findOneAndUpdate(
      {
        recruiterId: req.user.id,
        developerId: req.params.developerId
      },
      {
        $set: {
          status: "open",
          stageSnapshot,
          lastMessageAt: messageEntry.createdAt
        },
        $push: {
          messages: messageEntry
        },
        $inc: {
          unreadByDeveloper: 1
        },
        $setOnInsert: {
          recruiterId: req.user.id,
          developerId: req.params.developerId
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    ).populate(FEEDBACK_POPULATE);

    thread.unreadByRecruiter = 0;
    await thread.save();

    const recruiter = await User.findById(req.user.id).select("name username");

    await createNotification({
      userId: req.params.developerId,
      type: "feedback_message",
      title: "Recruiter shared feedback",
      message: `${recruiter?.name || recruiter?.username || "A recruiter"} sent feedback on your profile.`,
      meta: {
        threadId: thread._id,
        recruiterId: req.user.id,
        recruiterName: recruiter?.name || "",
        recruiterUsername: recruiter?.username || "",
        stage: stageSnapshot
      }
    });

    ok(res, mapThreadDetail(thread, req.user.role), "Feedback sent");
  } catch (error) {
    next(error);
  }
};

export const createDeveloperFeedback = async (req, res, next) => {
  try {
    const message = req.body?.message?.trim();

    if (!message) {
      return fail(res, 400, "Message is required.");
    }

    const recruiter = await User.findOne({ _id: req.params.recruiterId, role: "recruiter" }).select("username name");

    if (!recruiter) {
      return fail(res, 404, "Recruiter not found.");
    }

    const [existingThread, savedProfile] = await Promise.all([
      FeedbackThread.findOne({ recruiterId: req.params.recruiterId, developerId: req.user.id }),
      SavedProfile.findOne({ recruiterId: req.params.recruiterId, developerId: req.user.id }).select("stage")
    ]);

    if (!existingThread && !savedProfile) {
      return fail(res, 403, "You can message recruiters only after they save or shortlist your profile.");
    }

    const stageSnapshot = savedProfile?.stage || existingThread?.stageSnapshot || "";
    const messageEntry = {
      senderId: req.user.id,
      senderRole: "developer",
      type: "question",
      body: message,
      createdAt: new Date()
    };

    const thread = await FeedbackThread.findOneAndUpdate(
      {
        recruiterId: req.params.recruiterId,
        developerId: req.user.id
      },
      {
        $set: {
          status: "open",
          stageSnapshot,
          lastMessageAt: messageEntry.createdAt
        },
        $push: {
          messages: messageEntry
        },
        $inc: {
          unreadByRecruiter: 1
        },
        $setOnInsert: {
          recruiterId: req.params.recruiterId,
          developerId: req.user.id
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    ).populate(FEEDBACK_POPULATE);

    thread.unreadByDeveloper = 0;
    await thread.save();

    await createNotification({
      userId: req.params.recruiterId,
      type: "feedback_message",
      title: "Developer sent a follow-up",
      message: `${req.user.username} started or continued a feedback conversation.`,
      meta: {
        threadId: thread._id,
        developerId: req.user.id,
        developerUsername: req.user.username || "",
        stage: stageSnapshot
      }
    });

    ok(res, mapThreadDetail(thread, req.user.role), "Message sent");
  } catch (error) {
    next(error);
  }
};

export const createDeveloperToDeveloperFeedback = async (req, res, next) => {
  try {
    const message = req.body?.message?.trim();

    if (!message) {
      return fail(res, 400, "Message is required.");
    }

    const otherDeveloper = await User.findOne({ _id: req.params.developerId, role: "developer" }).select("username name");

    if (!otherDeveloper) {
      return fail(res, 404, "Developer not found.");
    }

    if (String(otherDeveloper._id) === String(req.user.id)) {
      return fail(res, 400, "You cannot message yourself.");
    }

    const messageEntry = {
      senderId: req.user.id,
      senderRole: "developer",
      type: "question",
      body: message,
      createdAt: new Date()
    };

    const thread = await FeedbackThread.findOneAndUpdate(
      {
        developerId: req.user.id,
        recruiterId: req.params.developerId
      },
      {
        $set: {
          status: "open",
          lastMessageAt: messageEntry.createdAt
        },
        $push: {
          messages: messageEntry
        },
        $inc: {
          unreadByRecruiter: 1
        },
        $setOnInsert: {
          developerId: req.user.id,
          recruiterId: req.params.developerId
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    ).populate(FEEDBACK_POPULATE);

    thread.unreadByDeveloper = 0;
    await thread.save();

    await createNotification({
      userId: req.params.developerId,
      type: "feedback_message",
      triggeredBy: req.user.id,
      data: {
        threadId: thread._id,
        preview: message.substring(0, 100)
      }
    });

    return ok(res, mapThreadDetail(thread, "developer"));
  } catch (error) {
    next(error);
  }
};

export const replyToFeedbackThread = async (req, res, next) => {
  try {
    const message = req.body?.message?.trim();

    if (!message) {
      return fail(res, 400, "Reply message is required.");
    }

    const thread = await findAuthorizedThread(req.params.threadId, req.user);

    if (!thread) {
      return fail(res, 404, "Feedback thread not found");
    }

    const senderRole = req.user.role === "recruiter" ? "recruiter" : "developer";
    const recipientId = senderRole === "recruiter" ? thread.developerId?._id : thread.recruiterId?._id;
    const recipient = senderRole === "recruiter" ? thread.developerId : thread.recruiterId;

    thread.messages.push({
      senderId: req.user.id,
      senderRole,
      type: senderRole === "developer" ? "question" : "reply",
      body: message,
      createdAt: new Date()
    });
    thread.lastMessageAt = new Date();
    thread.status = "open";

    if (senderRole === "recruiter") {
      thread.unreadByRecruiter = 0;
      thread.unreadByDeveloper += 1;
    } else {
      thread.unreadByDeveloper = 0;
      thread.unreadByRecruiter += 1;
    }

    await thread.save();
    await thread.populate(FEEDBACK_POPULATE);

    await createNotification({
      userId: recipientId,
      type: "feedback_message",
      title:
        senderRole === "developer"
          ? "Developer replied to your feedback"
          : "Recruiter replied to your feedback",
      message:
        senderRole === "developer"
          ? `${req.user.username} asked a follow-up question in the feedback inbox.`
          : `${req.user.username} replied in your feedback inbox.`,
      meta: {
        threadId: thread._id,
        participantId: recipient?._id || recipientId,
        participantUsername: recipient?.username || "",
        senderRole
      }
    });

    ok(res, mapThreadDetail(thread, req.user.role), "Reply sent");
  } catch (error) {
    next(error);
  }
};

export const markFeedbackThreadRead = async (req, res, next) => {
  try {
    const thread = await findAuthorizedThread(req.params.threadId, req.user);

    if (!thread) {
      return fail(res, 404, "Feedback thread not found");
    }

    if (req.user.role === "recruiter") {
      thread.unreadByRecruiter = 0;
    }

    if (req.user.role === "developer") {
      thread.unreadByDeveloper = 0;
    }

    await thread.save();

    ok(res, mapThreadDetail(thread, req.user.role), "Feedback thread marked as read");
  } catch (error) {
    next(error);
  }
};
