import { useState, useRef, useEffect } from 'react';
import { Search, Edit2 } from 'lucide-react';
import { ConversationListItem } from './ConversationListItem';

export const ConversationList = ({
  conversations,
  currentConversation,
  onSelectConversation,
  onNewChat,
  onSearch,
  onlineUsers
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      onSearch(searchQuery);
    }, 300);

    return () => clearTimeout(searchTimeoutRef.current);
  }, [searchQuery, onSearch]);

  return (
    <div className="flex flex-col h-full bg-white border-r">
      {/* Header */}
      <div className="p-3 md:p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-900">Messages</h1>
          <button
            onClick={onNewChat}
            className="p-2 hover:bg-gray-100 rounded-full transition"
          >
            <Edit2 size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-9 pr-3 py-2 bg-gray-100 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm">
            <p>No conversations yet</p>
          </div>
        ) : (
          conversations.map((conversation) => (
            <ConversationListItem
              key={conversation._id}
              conversation={conversation}
              isActive={currentConversation?._id === conversation._id}
              onSelect={onSelectConversation}
              isOnline={onlineUsers.has(
                conversation.participants[0]._id
              )}
            />
          ))
        )}
      </div>
    </div>
  );
};
