import { CheckCheck, Check } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export const MessageBubble = ({ message, isOwn, sender }) => {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3 gap-2`}>
      {!isOwn && sender?.avatar && (
        <img
          src={sender.avatar}
          alt={sender.username}
          className="w-8 h-8 rounded-full"
        />
      )}
      <div
        className={`max-w-xs lg:max-w-md rounded-lg px-3 py-2 ${
          isOwn
            ? 'bg-green-500 text-white rounded-br-none'
            : 'bg-gray-200 text-gray-900 rounded-bl-none'
        }`}
      >
        <p className="break-words text-sm">{message.content}</p>
        <div className={`flex items-center gap-1 mt-1 ${isOwn ? 'justify-end' : ''}`}>
          <span className={`text-xs ${isOwn ? 'text-green-100' : 'text-gray-600'}`}>
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
          {isOwn && (
            <div className="ml-1">
              {message.status === 'read' && (
                <CheckCheck size={14} className="text-blue-200" />
              )}
              {message.status === 'delivered' && (
                <CheckCheck size={14} className="text-green-100" />
              )}
              {message.status === 'sent' && (
                <Check size={14} className="text-green-100" />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
