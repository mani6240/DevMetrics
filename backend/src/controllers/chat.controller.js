import { Message } from "../models/Message.js";
import { Conversation } from "../models/Conversation.js";
import { User } from "../models/User.js";
import { sendResponse } from "../utils/response.js";

// Get all conversations for the current user
export const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const conversations = await Conversation.find({
      participants: userId
    })
      .populate("participants", "username email avatar")
      .populate("lastMessage")
      .sort({ lastMessageAt: -1 });

    sendResponse(res, 200, { conversations });
  } catch (error) {
    sendResponse(res, 500, { error: "Failed to fetch conversations" }, false);
  }
};

// Get messages for a conversation with pagination
export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate("sender", "username avatar")
      .lean();

    const total = await Message.countDocuments({ conversationId });

    sendResponse(res, 200, { messages: messages.reverse(), total });
  } catch (error) {
    sendResponse(res, 500, { error: "Failed to fetch messages" }, false);
  }
};

// Get or create conversation between two users
export const getOrCreateConversation = async (req, res) => {
  try {
    const { recipientId } = req.params;
    const userId = req.user._id;

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return sendResponse(res, 404, { error: "User not found" }, false);
    }

    // Find existing conversation
    let conversation = await Conversation.findOne({
      participants: {
        $all: [userId, recipientId]
      }
    })
      .populate("participants", "username email avatar")
      .populate("lastMessage");

    // Create new conversation if doesn't exist
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [userId, recipientId],
        unreadCounts: new Map([
          [userId, 0],
          [recipientId, 0]
        ])
      });

      conversation = await conversation.populate("participants", "username email avatar");
    }

    // Get recent messages
    const messages = await Message.find({ conversationId: conversation._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("sender", "username avatar")
      .lean();

    sendResponse(res, 200, {
      conversation,
      messages: messages.reverse()
    });
  } catch (error) {
    console.error("Error in getOrCreateConversation:", error);
    sendResponse(res, 500, { error: "Failed to get or create conversation" }, false);
  }
};

// Mark conversation messages as read
export const markConversationAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    // Mark all messages in conversation as read
    await Message.updateMany(
      { conversationId, sender: { $ne: userId } },
      { status: "read", readAt: new Date() }
    );

    // Reset unread count for this user
    await Conversation.findByIdAndUpdate(
      conversationId,
      { $set: { [`unreadCounts.${userId}`]: 0 } }
    );

    sendResponse(res, 200, { success: true });
  } catch (error) {
    sendResponse(res, 500, { error: "Failed to mark messages as read" }, false);
  }
};

// Search conversations
export const searchConversations = async (req, res) => {
  try {
    const { query } = req.query;
    const userId = req.user._id;

    const conversations = await Conversation.find({
      participants: userId
    })
      .populate({
        path: "participants",
        match: { username: { $regex: query, $options: "i" } },
        select: "username email avatar"
      })
      .populate("lastMessage");

    // Filter out conversations where search didn't match
    const filtered = conversations.filter((conv) =>
      conv.participants.some((p) => p.username.toLowerCase().includes(query.toLowerCase()))
    );

    sendResponse(res, 200, { conversations: filtered });
  } catch (error) {
    sendResponse(res, 500, { error: "Failed to search conversations" }, false);
  }
};
