import React, { createContext, useContext, useState, useEffect } from "react";
import {
  useGetChatsQuery,
  useCreateChatMutation,
  useAddMessageToChatMutation,
  useUpdateChatTitleMutation,
  useGetChatContentsQuery,
} from "../features/chat/chatApi";
import { useSelector } from "react-redux";
import { selectUser } from "../features/auth/authSlice";

const ChatContext = createContext();

export function ChatProvider({ children }) {
  const [chatId, setChatId] = useState(null);
  const [currentChat, setCurrentChat] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [showActionButton, setShowActionButton] = useState(false);

  const user = useSelector(selectUser);

  const { data: chats = [], isLoading: isChatsLoading } = useGetChatsQuery();

  const {
    data: chatContents,
    isSuccess: isChatContentsQuerySuccess,
    refetch: refetchChatContents,
  } = useGetChatContentsQuery(chatId, {
    skip: !chatId || !user,
  });

  const [createChat] = useCreateChatMutation();
  const [addMessageToChat] = useAddMessageToChatMutation();
  const [renameChat] = useUpdateChatTitleMutation();

  // Sync chat messages with fetched chat contents
  useEffect(() => {
    if (isChatContentsQuerySuccess && chatContents?.data?.messages) {
      setChatMessages(chatContents.data.messages);
    }
  }, [chatContents, isChatContentsQuerySuccess]);

  const handleCreateChat = async (model_name, message_content, attached_file) => {
    try {
      const response = await createChat({
        model_name,
        message_content,
        attached_file,
      }).unwrap();
      setChatId(response.data.id);
      setChatMessages([]); // Clear messages for new chat
      return response.data.id;
    } catch (error) {
      console.error("Error creating chat:", error);
      throw error;
    }
  };

  const handleAddMessageToChat = async (chatId, message_content, model_name, attached_file) => {
    try {
      await addMessageToChat({ chatId, message_content, model_name, attached_file }).unwrap();
      refetchChatContents(); // Refresh chat contents after adding a message
    } catch (error) {
      console.error(`Error adding message to chat ID ${chatId}:`, error);
      throw error;
    }
  };

  const handleRenameChat = async (chatId, newTitle) => {
    try {
      await renameChat({ chatId, newTitle }).unwrap();
    } catch (error) {
      console.error(`Error renaming chat ID ${chatId}:`, error);
      throw error;
    }
  };

  const handleClearId = () => {
    setChatId(null);
    setCurrentChat(null);
    setChatMessages([]); // Clear messages when starting a new chat
  };

  return (
    <ChatContext.Provider
      value={{
        chats,
        chatMessages,
        setChatMessages,
        chatId,
        setChatId,
        currentChat,
        setCurrentChat,
        showActionButton,
        setShowActionButton,
        isChatsLoading,
        handleCreateChat,
        handleAddMessageToChat,
        handleRenameChat,
        handleClearId,
        isChatContentsQuerySuccess,
        refetchChatContents,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
}