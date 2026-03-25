import { useEffect } from 'react';
import { useMessages } from '../hooks/useMessages';
import { ConversationList } from '../components/chat/ConversationList';
import { ChatWindow } from '../components/chat/ChatWindow';

export const MessagesPage = () => {
  const {
    conversations,
    messages,
    currentConversation,
    loading,
    onlineUsers,
    error,
    fetchConversations,
    startConversation,
    sendMessage,
    markAsRead,
    searchConversations,
    setCurrentConversation
  } = useMessages();

  // Load conversations on mount
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Mark messages as read when conversation changes
  useEffect(() => {
    markAsRead();
  }, [currentConversation?._id, markAsRead]);

  const handleSelectConversation = (conversation) => {
    setCurrentConversation(conversation);
  };

  const handleNewChat = () => {
    // TODO: Open user search modal
    console.log('Open new chat modal');
  };

  return (
    <div className="h-screen bg-white flex flex-col md:flex-row">
      {/* Conversation List */}
      <div className="w-full md:w-96 md:border-r border-gray-200">
        <ConversationList
          conversations={conversations}
          currentConversation={currentConversation}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onSearch={searchConversations}
          onlineUsers={onlineUsers}
        />
      </div>

      {/* Chat Window */}
      <div className="hidden md:flex flex-1 flex-col">
        <ChatWindow
          conversation={currentConversation}
          messages={messages}
          loading={loading}
          onSendMessage={sendMessage}
        />
      </div>

      {/* Mobile Chat View */}
      <div className="md:hidden flex-1 flex flex-col">
        {currentConversation ? (
          <ChatWindow
            conversation={currentConversation}
            messages={messages}
            loading={loading}
            onSendMessage={sendMessage}
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-gray-50">
            <p className="text-gray-500">Select a conversation to start</p>
          </div>
        )}
      </div>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg">
          {error}
        </div>
      )}
    </div>
  );
};

export default MessagesPage;
