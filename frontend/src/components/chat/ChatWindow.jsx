import { useEffect, useRef, useState } from 'react';
import { Send, Plus } from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import { useAuth } from '../../hooks/useAuth';

export const ChatWindow = ({
  conversation,
  messages,
  loading,
  onSendMessage
}) => {
  const [inputValue, setInputValue] = useState('');
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !conversation) return;

    onSendMessage(inputValue);
    setInputValue('');
  };

  if (!conversation) {
    return (
      <div className="hidden md:flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <p className="text-gray-500 text-lg">Select a conversation to start chatting</p>
        </div>
      </div>
    );
  }

  const otherParticipant = conversation.participants.find((p) => p._id !== user?._id);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="border-b p-3 md:p-4 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={otherParticipant?.avatar || '/default-avatar.png'}
              alt={otherParticipant?.username}
              className="w-10 h-10 rounded-full"
            />
            <div>
              <h2 className="font-semibold text-gray-900">
                {otherParticipant?.username}
              </h2>
              <p className="text-xs text-gray-500">Active now</p>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-full transition">
            <Plus size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-2">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center items-center h-full">
            <p className="text-gray-500">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message._id}
              message={message}
              isOwn={message.sender._id === user?._id}
              sender={message.sender}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t p-3 md:p-4 bg-white">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="p-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};
