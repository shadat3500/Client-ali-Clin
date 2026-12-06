import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { IoAttach, IoSendSharp } from "react-icons/io5";
import AiImage from "../assets/ai_logo.png";
import "react-datepicker/dist/react-datepicker.css";
import WholeWebsiteLoader from "./Loader/WholeWebsiteLoader";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { selectAccessToken, selectUser } from "../features/auth/authSlice";
import userImage from "../assets/file (5).png";
import Loader from "./Loader";
import md5 from "md5";
import "react-datetime-picker/dist/DateTimePicker.css";
import "react-calendar/dist/Calendar.css";
import "react-clock/dist/Clock.css";
import "./ChatArea.css";
import { RichTextDisplay } from "./Modals/RichTextDisplay";
import { FaMicrophone } from "react-icons/fa6";
import { VoiceInputModal } from "./Modals/VoiceInputModal";
import { MessageActions } from "./MessageActions";
import {
  useGetChatContentsQuery,
  useGetChatsQuery,
} from "../features/chat/chatApi";
import axios from "axios";
import { useChat } from "../context/ChatContext";

export function ChatArea({ setIsSidebarOpen, showHeaderAndSidebar }) {
  const { id: currentChatId } = useParams();
  const navigate = useNavigate();
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("Chartwright");
  const fileInputRef = useRef(null);
  const [attachedFile, setAttachedFile] = useState(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const { data: chats = [], isLoading, refetch } = useGetChatsQuery();
  const { refetch: refetchChatContents } = useGetChatContentsQuery(
    currentChatId,
    {
      skip: !currentChatId,
    }
  );
  const user = useSelector(selectUser);
  const token = useSelector(selectAccessToken);

  const { chatMessages, setChatMessages, setChatId } = useChat();

  const emailHash = user?.email
    ? md5(user.email.trim().toLowerCase())
    : "default";
  const gravatarUrl = `https://www.gravatar.com/avatar/${emailHash}?d=identicon`;

  const [input, setInput] = useState("");
  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);

  const { data, isLoading: isChatLoading } = useGetChatContentsQuery(
    currentChatId,
    {
      skip: !currentChatId,
    }
  );

  // Sync chat messages with fetched data
  useEffect(() => {
    if (data?.data?.messages) {
      setChatMessages(data.data.messages);
    }
  }, [data, setChatMessages]);

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Smooth scroll to bottom
  const smoothScrollToBottom = useCallback(() => {
    const chatContainer = chatContainerRef.current;
    if (!chatContainer) return;

    const start = chatContainer.scrollTop;
    const end = chatContainer.scrollHeight;
    const duration = 300;
    const startTime = performance.now();

    const animateScroll = (currentTime) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      chatContainer.scrollTop = start + (end - start) * progress;

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  }, []);

  // Scroll to bottom when messages change or loading state changes
  useEffect(() => {
    smoothScrollToBottom();
  }, [chatMessages, isAiLoading, smoothScrollToBottom]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/svg+xml",
      "image/webp",
      "text/plain",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/html",
    ];

    if (allowedTypes.includes(file.type)) {
      setAttachedFile(file);
      toast.success("File selected successfully!");
    } else {
      toast.error(
        "Unsupported file format. Please upload a valid document or image."
      );
      event.target.value = null;
    }
  };

  const handleVoiceSubmit = (transcript) => {
    setInput(transcript);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isAiLoading || (!input.trim() && !attachedFile)) return;

    // Create a temporary user message
    const tempMessageId = `temp-${Date.now()}`;
    const userMessage = {
      id: tempMessageId,
      sent_by: "user",
      message_content: input,
      timestamp: new Date().toISOString(),
      model_name: selectedModel,
    };

    // Add user message to UI immediately
    setChatMessages((prev) => [...prev, userMessage]);
    setInput("");
    setAttachedFile(null);
    fileInputRef.current.value = null;
    setIsAiLoading(true);

    try {
      let newChatId = currentChatId;

      if (!currentChatId) {
        // Create new chat
        const formData = new FormData();
        formData.append("model_name", selectedModel);
        formData.append("message_content", input);
        if (attachedFile) {
          formData.append("attached_file", attachedFile);
        }

        const response = await axios.post(
          "https://lbserver.clintechso.com/api/chat/create_chat/",
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        refetch(); // Refetch chats to update the list

        newChatId = response?.data?.data?.id;
        setChatId(newChatId);
        navigate(`/chat/${newChatId}`);
      } else {
        // Add message to existing chat
        const formData = new FormData();
        formData.append("chat_id", currentChatId);
        formData.append("message_content", input);
        formData.append("model_name", selectedModel);
        if (attachedFile) {
          formData.append("attached_file", attachedFile);
        }

        await axios.post(
          "https://lbserver.clintechso.com/api/chat/add_message_to_chat/",
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        
        // Refetch chat contents to get the updated messages (including bot response)
        await refetchChatContents();
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleModelSelect = (modelName) => {
    setSelectedModel(modelName);
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 dark:text-white overflow-hidden relative">
        <div className="flex space-x-4 absolute left-1/3 top-6">
          {["Chartwright", "TranscriptX", "Redactify", "Validify"].map(
            (model) => (
              <button
                key={model}
                onClick={() => handleModelSelect(model)}
                className={`py-2 px-4 border rounded-lg text-black bg-white border-gray-300 hover:bg-gray-100 focus:outline-none ${
                  selectedModel === model
                    ? "!bg-blue-500 text-white"
                    : "!bg-transparent !text-black"
                }`}
              >
                {model}
              </button>
            )
          )}
        </div>

        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 mt-8"
          style={{ maxHeight: "calc(100vh - 210px)" }}
        >
          {!chatMessages?.length && !currentChatId ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="p-8">
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#15427A] mb-4">
                  Hello {user?.name || "Guest"}
                </h1>
                <p className="text-2xl mb-6">How Can I Help You Today</p>
              </div>
            </div>
          ) : (
            <>
              {chatMessages?.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sent_by === "user"
                      ? "flex-row items-center gap-2"
                      : "flex-row"
                  }`}
                >
                  {message.sent_by === "bot" ? (
                    <img
                      src={AiImage || "/placeholder.svg"}
                      alt="AI"
                      className="w-8 h-8 rounded-full mr-2"
                    />
                  ) : (
                    <Link to="/editProfile">
                      <img
                        src={
                          user?.profile_picture
                            ? `https://lbserver.clintechso.com/api${user.profile_picture}`
                            : userImage
                        }
                        alt="User"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    </Link>
                  )}
                  <div className="flex flex-col">
                    <div
                      className={`max-w-3xl rounded-lg p-4 ${
                        message.sent_by === "bot"
                          ? "bg-white text-black dark:bg-opacity-0 shadow-xl dark:text-white max-w-3xl"
                          : "bg-gradient-to-t from-[#b9b9b9] to-[#F5F5F5] text-black my-3 max-w-3xl"
                      }`}
                    >
                      <RichTextDisplay content={message.message_content} />
                    </div>
                    {message.sent_by === "bot" && (
                      <MessageActions
                        messageId={message.id}
                        content={message.message_content}
                        onRegenerate={async (messageId) => {
                          try {
                            const formData = new FormData();
                            formData.append("chatId", currentChatId);
                            formData.append(
                              "message_content",
                              message.message_content
                            );
                            formData.append("model_name", selectedModel);
                            await axios.post(
                              "https://lbserver.clintechso.com/api/chat/add_message_to_chat/",
                              formData,
                              {
                                headers: {
                                  Authorization: `Bearer ${token}`,
                                  "Content-Type": "multipart/form-data",
                                },
                              }
                            );
                            refetchChatContents();
                          } catch (error) {
                            console.error("Error regenerating message:", error);
                          }
                        }}
                      />
                    )}
                  </div>
                </div>
              ))}

              {isAiLoading && (
                <div className="flex items-center gap-2">
                  <img
                    src={AiImage || "/placeholder.svg"}
                    alt="AI"
                    className="w-8 h-8 rounded-full"
                  />
                  <Loader />
                </div>
              )}
            </>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 flex items-center border-t sticky bg-white dark:bg-gray-800"
        >
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <IoAttach className="text-3xl" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".txt,.doc,.docx,.pdf,.html,.jpg,.jpeg,.png,.gif,.svg,.webp"
          />

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            ref={inputRef}
            placeholder="Type your message (Shift + Enter for new line)"
            autoComplete="off"
            rows={1}
            className="flex-1 mx-2 p-3 py-5 border dark:border-gray-600 dark:placeholder:text-gray-100 rounded-lg resize-none focus:outline-none focus:ring focus:border-indigo-500 dark:bg-gray-700 dark:text-white placeholder:text-sm"
            style={{ overflow: "hidden" }}
          />

          <button
            type="button"
            onClick={() => setIsVoiceModalOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <FaMicrophone className="text-2xl" />
          </button>

          <button
            type="submit"
            className={`ml-2 p-3 rounded-full cursor-pointer ${
              isAiLoading
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "text-white"
            }`}
            disabled={isAiLoading || (!input.trim() && !attachedFile)}
          >
            <IoSendSharp className="text-3xl text-black dark:text-white" />
          </button>
        </form>

        <VoiceInputModal
          isOpen={isVoiceModalOpen}
          onClose={() => setIsVoiceModalOpen(false)}
          onSubmit={handleVoiceSubmit}
        />
      </div>
    </div>
  );
}
