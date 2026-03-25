import clsx from 'clsx';
import { Circle } from 'lucide-react';

export const ConversationListItem = ({
  conversation,
  isActive,
  onSelect,
  isOnline
}) => {
  const otherParticipant = conversation.participants[0];
  const lastMessage = conversation.lastMessage;
  const unreadCount = conversation.unreadCounts?.[otherParticipant._id] || 0;

  return (
    <div
      onClick={() => onSelect(conversation)}
      className={clsx(
        'p-3 cursor-pointer hover:bg-gray-100 transition-colors border-b',
        isActive && 'bg-gray-100'
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <img
            src={otherParticipant.avatar || '/default-avatar.png'}
            alt={otherParticipant.username}
            className="w-12 h-12 rounded-full"
          />
          {isOnline && (
            <Circle
              size={12}
              className="absolute bottom-0 right-0 fill-green-500 text-green-500"
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h3 className="font-semibold text-sm text-gray-900">
              {otherParticipant.username}
            </h3>
            {lastMessage && (
              <span className="text-xs text-gray-500">
                {new Date(conversation.lastMessageAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600 truncate mt-1">
            {lastMessage?.content || 'No messages yet'}
          </p>
        </div>
        {unreadCount > 0 && (
          <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center ml-2">
            <span className="text-xs font-bold text-white">{unreadCount}</span>
          </div>
        )}
      </div>
    </div>
  );
};
