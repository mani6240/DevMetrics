import { useEffect, useState, useCallback } from 'react';
import { useAuth } from './useAuth';
import apiClient from '../services/apiClient';
import { io } from 'socket.io-client';

let socket = null;

const trimTrailingSlash = (value = '') => value.replace(/\/+$/, '');

const getOriginFromApiUrl = (apiUrl = '') => {
  if (!apiUrl) {
    return '';
  }

  try {
    if (typeof window !== 'undefined') {
      return new URL(apiUrl, window.location.origin).origin;
    }

    return new URL(apiUrl).origin;
  } catch {
    return '';
  }
};

const resolveSocketUrl = () => {
  const explicitSocketUrl = trimTrailingSlash(import.meta.env.VITE_SOCKET_URL || '');
  if (explicitSocketUrl) {
    return explicitSocketUrl;
  }

  const apiOrigin = getOriginFromApiUrl(import.meta.env.VITE_API_URL || '');
  if (apiOrigin) {
    return apiOrigin;
  }

  return 'http://localhost:5000';
};

export const useMessages = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [error, setError] = useState(null);

  // Initialize Socket.io connection
  useEffect(() => {
    if (!user) return;

    if (!socket) {
      socket = io(resolveSocketUrl(), {
        auth: {
          token: localStorage.getItem('token')
        }
      });

      socket.on('connect', () => {
        console.log('Connected to socket server');
        // Notify socket that user is online
        socket.emit('user:join', user._id);
      });

      socket.on('user:online', (data) => {
        setOnlineUsers((prev) => new Set([...prev, data.userId]));
      });

      socket.on('user:offline', (data) => {
        setOnlineUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(data.userId);
          return updated;
        });
      });

      socket.on('message:new', (data) => {
        setMessages((prev) => [...prev, data]);
      });

      socket.on('message:read', (data) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg._id === data.messageId ? { ...msg, status: 'read' } : msg
          )
        );
      });

      socket.on('disconnect', () => {
        console.log('Disconnected from socket server');
      });
    }

    return () => {
      // Don't disconnect, keep the connection alive
    };
  }, [user]);

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/chat/conversations');
      setConversations(response.data.conversations);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch conversations');
      console.error('Error fetching conversations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (conversationId) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/chat/conversations/${conversationId}/messages`);
      setMessages(response.data.messages);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch messages');
      console.error('Error fetching messages:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Get or create conversation with a user
  const startConversation = useCallback(async (recipientId) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/chat/conversations/${recipientId}`);
      setCurrentConversation(response.data.conversation);
      setMessages(response.data.messages);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to start conversation');
      console.error('Error starting conversation:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Send a message
  const sendMessage = useCallback(
    (content) => {
      if (!currentConversation || !user) return;

      const recipientId = currentConversation.participants.find(
        (p) => p._id !== user._id
      )?._id;

      socket?.emit('message:send', {
        conversationId: currentConversation._id,
        senderId: user._id,
        recipientId,
        content
      });
    },
    [currentConversation, user]
  );

  // Mark messages as read
  const markAsRead = useCallback(async () => {
    if (!currentConversation) return;

    try {
      await apiClient.patch(`/chat/conversations/${currentConversation._id}/read`);
      socket?.emit('message:read', {
        conversationId: currentConversation._id,
        userId: user._id
      });
    } catch (err) {
      console.error('Error marking messages as read:', err);
    }
  }, [currentConversation, user]);

  // Search conversations
  const searchConversations = useCallback(async (query) => {
    try {
      if (!query.trim()) {
        fetchConversations();
        return;
      }
      const response = await apiClient.get('/chat/search', { params: { query } });
      setConversations(response.data.conversations);
    } catch (err) {
      console.error('Error searching conversations:', err);
    }
  }, [fetchConversations]);

  return {
    conversations,
    messages,
    currentConversation,
    loading,
    onlineUsers,
    error,
    fetchConversations,
    fetchMessages,
    startConversation,
    sendMessage,
    markAsRead,
    searchConversations,
    setCurrentConversation
  };
};
