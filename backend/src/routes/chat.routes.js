import express from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  getConversations,
  getMessages,
  getOrCreateConversation,
  markConversationAsRead,
  searchConversations
} from "../controllers/chat.controller.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get all conversations for current user
router.get("/conversations", getConversations);

// Get or create conversation with a user
router.get("/conversations/:recipientId", getOrCreateConversation);

// Get messages for a conversation
router.get("/conversations/:conversationId/messages", getMessages);

// Mark conversation as read
router.patch("/conversations/:conversationId/read", markConversationAsRead);

// Search conversations
router.get("/search", searchConversations);

export default router;
