import { Message } from "../models/Message.js";
import { Conversation } from "../models/Conversation.js";
import { User } from "../models/User.js";

// Store active socket connections: { userId: socketId }
const activeUsers = new Map();

export const initializeSocket = (io) => {
  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    // User joins - we'll get userId from auth
    socket.on("user:join", (userId) => {
      activeUsers.set(userId, socket.id);
      socket.join(`user:${userId}`);
      console.log(`User ${userId} joined room user:${userId}`);
      
      // Notify others that user is online
      io.emit("user:online", { userId, socketId: socket.id });
    });

    // Handle sending a message
    socket.on("message:send", async (data) => {
      try {
        const { conversationId, senderId, recipientId, content } = data;

        // Create message in database
        const message = await Message.create({
          conversationId,
          sender: senderId,
          content,
          status: "sent"
        });

        // Update conversation
        await Conversation.findByIdAndUpdate(
          conversationId,
          {
            lastMessage: message._id,
            lastMessageAt: new Date(),
            $set: {
              [`unreadCounts.${recipientId}`]: (await Conversation.findById(conversationId)).unreadCounts.get(recipientId) + 1 || 1
            }
          },
          { new: true }
        );

        // Emit message to recipient if online
        const recipientSocketId = activeUsers.get(recipientId.toString());
        if (recipientSocketId) {
          io.to(`user:${recipientId}`).emit("message:new", {
            _id: message._id,
            conversationId,
            sender: senderId,
            content,
            status: "delivered",
            createdAt: message.createdAt
          });

          // Update message status to delivered
          await Message.findByIdAndUpdate(message._id, { status: "delivered" });
        }

        // Emit to sender for confirmation
        socket.emit("message:sent", {
          _id: message._id,
          conversationId,
          content,
          status: recipientSocketId ? "delivered" : "sent",
          createdAt: message.createdAt
        });
      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("message:error", { error: "Failed to send message" });
      }
    });

    // Mark message as read
    socket.on("message:read", async (data) => {
      try {
        const { messageId, conversationId, userId } = data;

        await Message.findByIdAndUpdate(messageId, {
          status: "read",
          readAt: new Date()
        });

        // Update unread count in conversation
        await Conversation.findByIdAndUpdate(
          conversationId,
          {
            $set: {
              [`unreadCounts.${userId}`]: 0
            }
          }
        );

        // Emit to sender
        io.emit("message:read", { messageId, conversationId });
      } catch (error) {
        console.error("Error marking message as read:", error);
      }
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      // Find and remove the user from activeUsers
      for (const [userId, socketId] of activeUsers.entries()) {
        if (socketId === socket.id) {
          activeUsers.delete(userId);
          io.emit("user:offline", { userId });
          console.log(`User ${userId} disconnected`);
          break;
        }
      }
    });
  });

  return io;
};

export const getActiveUsers = () => activeUsers;
