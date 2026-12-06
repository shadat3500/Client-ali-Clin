import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  IoAttach,
  IoSendSharp,
  IoRefresh,
  IoCopyOutline,
} from 'react-icons/io5';
import { FaThumbsUp, FaThumbsDown } from 'react-icons/fa';
import AiImage from '../assets/ai_logo.png';
import 'react-datepicker/dist/react-datepicker.css';
import WholeWebsiteLoader from './Loader/WholeWebsiteLoader';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { selectAccessToken, selectUser } from '../features/auth/authSlice';
import userImage from '../assets/file (5).png';
import Loader from './Loader';
import md5 from 'md5';
import 'react-datetime-picker/dist/DateTimePicker.css';
import 'react-calendar/dist/Calendar.css';
import 'react-clock/dist/Clock.css';
import './ChatArea.css';
import { RichTextDisplay } from './Modals/RichTextDisplay';
import { FaMicrophone } from 'react-icons/fa6';
import { VoiceInputModal } from './Modals/VoiceInputModal';
import {
  useGetChatContentsQuery,
  useGetChatsQuery,
} from '../features/chat/chatApi';
import axios from 'axios';
import { useChat } from '../context/ChatContext';
import { useGetTokensQuery } from '../features/token/token';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, mediaUrl } from '../config';

export function ChatArea({
  setIsSidebarOpen,
  showHeaderAndSidebar,
  setInstructionInput,
}) {
  const { id: currentChatId } = useParams();
  const navigate = useNavigate();
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('Chartwright');
  const fileInputRef = useRef(null);
  const [attachedFile, setAttachedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const { data: chats = [], isLoading, refetch } = useGetChatsQuery();
  const { data: tokenData, refetch: tokenRefetch } = useGetTokensQuery();
  const { refetch: refetchChatContents } = useGetChatContentsQuery(
    currentChatId,
    {
      skip: !currentChatId,
    }
  );
  const user = useSelector(selectUser);
  const token = useSelector(selectAccessToken);
  const { openTokenLimitModal } = useAuth();

  const { chatMessages, setChatMessages, setChatId, handleClearId } = useChat();

  const [feedbackState, setFeedbackState] = useState({});

  const emailHash = user?.email
    ? md5(user.email.trim().toLowerCase())
    : 'default';
  const gravatarUrl = `https://www.gravatar.com/avatar/${emailHash}?d=identicon`;

  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);

  const { data, isLoading: isChatLoading } = useGetChatContentsQuery(
    currentChatId,
    {
      skip: !currentChatId,
    }
  );

  useEffect(() => {
    if (data?.data?.messages) {
      setChatMessages(data.data.messages);
    }
  }, [data, setChatMessages]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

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

  useEffect(() => {
    smoothScrollToBottom();
  }, [chatMessages, isAiLoading, smoothScrollToBottom]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/svg+xml',
      'image/webp',
      'text/plain',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/html',
    ];

    if (allowedTypes.includes(file.type)) {
      setAttachedFile(file);
      // create preview URL for images
      if (file.type.startsWith('image/')) {
        try {
          const url = URL.createObjectURL(file);
          setPreviewUrl(url);
        } catch (err) {
          setPreviewUrl(null);
        }
      } else {
        setPreviewUrl(null);
      }
      toast.success('File selected successfully!');
    } else {
      toast.error(
        'Unsupported file format. Please upload a valid document or image.'
      );
      event.target.value = null;
    }
  };

  // remove attached file and clear preview
  const removeAttachedFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = null;
    if (previewUrl) {
      try {
        URL.revokeObjectURL(previewUrl);
      } catch (e) {
        console.error(e);
      }
      setPreviewUrl(null);
    }
  };

  // cleanup preview URL on unmount or when changed
  useEffect(() => {
    return () => {
      if (previewUrl) {
        try { 
          URL.revokeObjectURL(previewUrl);
        } catch (e) {
          console.error(e);
        }
      }
    };
  }, [previewUrl]);

  const handleVoiceSubmit = (transcript) => {
    setInput(transcript);
  };

  const TOKEN_LIMIT = 1500000;

  const isTokenLimitExceeded = () => {
    // The backend knows whether the user is subscribed (unlimited) or on the free limit.
    if (tokenData && 'limit_reached' in tokenData) return tokenData.limit_reached;
    return tokenData?.total_usage >= TOKEN_LIMIT;
  };

  const handleTokenLimitExceeded = () => {
    toast.error('Token limit reached! Please subscribe to continue.');
    openTokenLimitModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isTokenLimitExceeded()) {
      handleTokenLimitExceeded();
      return;
    }

    if (isAiLoading || (!input.trim() && !attachedFile)) return;

    const tempMessageId = `temp-${Date.now()}`;
    const userMessage = {
      id: tempMessageId,
      sent_by: 'user',
      message_content: input,
      timestamp: new Date().toISOString(),
      model_name: selectedModel,
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setInput('');
    setAttachedFile(null);
    fileInputRef.current.value = null;
    setIsAiLoading(true);

    try {
      let newChatId = currentChatId;

      if (!currentChatId) {
        const formData = new FormData();
        formData.append('model_name', selectedModel);
        formData.append('message_content', input);
        if (attachedFile) {
          formData.append('attached_file', attachedFile);
        }

        const response = await axios.post(
          `${API_BASE_URL}/chat/create_chat/`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
          }
        );

        refetch();
        tokenRefetch();
        newChatId = response?.data?.data?.id;
        setChatId(newChatId);
        navigate(`/chat/${newChatId}`);
      } else {
        const formData = new FormData();
        formData.append('chat_id', currentChatId);
        formData.append('message_content', input);
        formData.append('model_name', selectedModel);
        if (attachedFile) {
          formData.append('attached_file', attachedFile);
        }

        await axios.post(
          `${API_BASE_URL}/chat/add_message_to_chat/`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
          }
        );
        await tokenRefetch();
        await refetchChatContents();
      }
    } catch (error) {
      console.error('Error:', error);
      setChatMessages((prev) => prev.filter((msg) => msg.id !== tempMessageId));
      if (error?.response?.status === 403) {
        handleTokenLimitExceeded();
      } else {
        toast.error(
          error?.response?.data?.message ||
            'Failed to send message. Please try again.'
        );
      }
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleRegenerate = async (messageId) => {
    if (isTokenLimitExceeded()) {
      handleTokenLimitExceeded();
      return;
    }

    if (isAiLoading) return;

    const messageToRegenerate = chatMessages.find(
      (msg) => msg.id === messageId
    );
    if (!messageToRegenerate || messageToRegenerate.sent_by !== 'user') return;

    setIsAiLoading(true);

    try {
      const formData = new FormData();
      formData.append('chat_id', currentChatId);
      formData.append('message_content', messageToRegenerate.message_content);
      formData.append('model_name', messageToRegenerate.model_name);

      await axios.post(
        `${API_BASE_URL}/chat/add_message_to_chat/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      await tokenRefetch();

      await refetchChatContents();
      toast.success('Message regenerated successfully!');
    } catch (error) {
      console.error('Error regenerating message:', error);
      toast.error(
        error?.response?.data?.message ||
          'Failed to regenerate message. Please try again.'
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleLike = (messageId) => {
    setFeedbackState((prev) => {
      const currentState = prev[messageId] || { liked: false, disliked: false };
      if (currentState.liked) {
        return { ...prev, [messageId]: { liked: false, disliked: false } };
      } else {
        return { ...prev, [messageId]: { liked: true, disliked: false } };
      }
    });
  };

  const handleDislike = (messageId) => {
    setFeedbackState((prev) => {
      const currentState = prev[messageId] || { liked: false, disliked: false };
      if (currentState.disliked) {
        return { ...prev, [messageId]: { liked: false, disliked: false } };
      } else {
        return { ...prev, [messageId]: { liked: false, disliked: true } };
      }
    });
  };

  const handleCopy = (content) => {
    navigator.clipboard
      .writeText(content)
      .then(() => {
        toast.success('Response copied to clipboard!');
      })
      .catch((err) => {
        console.error('Failed to copy:', err);
        toast.error('Failed to copy response.');
      });
  };

  const handleModelSelect = (modelName) => {
    setSelectedModel(modelName);
    navigate('/');
    handleClearId();
  };

  const handleInstructionSelect = useCallback((instruction) => {
    console.log('handleInstructionSelect called with:', instruction); // Debugging
    setInput(instruction);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    if (setInstructionInput) {
      console.log('Setting instruction input handler'); // Debugging
      setInstructionInput(handleInstructionSelect);
    }
  }, [setInstructionInput, handleInstructionSelect]);

  return (
    <div className="flex flex-col h-[calc(100vh-26px)] lg:h-[calc(100vh-96px)]">
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 dark:text-white overflow-hidden relative">
        <div className="absolute left-1/4 lg:top-6 top-8 grid grid-cols-2 lg:flex lg:space-x-4 gap-4">
          {['Chartwright', 'TranscriptX', 'Redactify', 'Validify'].map(
            (model) => (
              <button
                key={model}
                onClick={() => handleModelSelect(model)}
                className={`py-2 px-4 border rounded-lg text-black bg-white border-gray-300 hover:bg-gray-100 focus:outline-none ${
                  selectedModel === model
                    ? '!bg-blue-500 text-white'
                    : '!bg-white !text-black'
                }`}
              >
                {model}
              </button>
            )
          )}
        </div>

        <div
          ref={chatContainerRef}
          className="chat-container flex-1 overflow-y-auto p-4 space-y-4 mt-8 "
        >
          {!chatMessages?.length && !currentChatId ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="p-8">
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#15427A]">
                  Hello, {user?.name === 'null' ? 'Guest' : user?.name}
                </h1>
                <p className="text-2xl">How Can I Help You Today</p>
              </div>
            </div>
          ) : (
            <>
              {chatMessages?.map((message, index) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sent_by === 'user'
                      ? 'flex-row items-center gap-2'
                      : 'flex-row'
                  }`}
                >
                  {message.sent_by === 'bot' ? (
                    <img
                      src={AiImage || '/placeholder.svg'}
                      alt="AI"
                      className="w-8 h-8 rounded-full mr-2"
                    />
                  ) : (
                    <Link to="/editProfile">
                      <img
                        src={
                          user?.profile_picture
                            ? mediaUrl(user.profile_picture)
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
                        message.sent_by === 'bot'
                          ? 'bg-white text-black dark:bg-opacity-0 shadow-xl dark:text-white max-w-3xl'
                          : 'bg-gradient-to-t from-[#b9b9b9] to-[#F5F5F5] text-black my-3 max-w-3xl'
                      }`}
                    >
                      <RichTextDisplay content={message.message_content} />
                    </div>
                    {message.sent_by === 'bot' && (
                      <div className="flex items-center mt-2 space-x-2">
                        {index > 0 &&
                          chatMessages[index - 1].sent_by === 'user' && (
                            <button
                              onClick={() =>
                                handleRegenerate(chatMessages[index - 1].id)
                              }
                              className={`p-2 rounded transition-colors ${
                                isTokenLimitExceeded() || isAiLoading
                                  ? 'text-gray-300 cursor-not-allowed dark:text-gray-600'
                                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                              }`}
                              title={
                                isTokenLimitExceeded()
                                  ? 'You have reached your monthly limit.'
                                  : 'Regenerate response'
                              }
                              disabled={isAiLoading || isTokenLimitExceeded()}
                            >
                              <IoRefresh className="text-xl" />
                            </button>
                          )}
                        <button
                          onClick={() => handleLike(message.id)}
                          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                          title="Like response"
                        >
                          <FaThumbsUp
                            className={`text-xl ${
                              feedbackState[message.id]?.liked
                                ? 'fill-current text-blue-500'
                                : 'text-gray-500'
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => handleDislike(message.id)}
                          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                          title="Dislike response"
                        >
                          <FaThumbsDown
                            className={`text-xl ${
                              feedbackState[message.id]?.disliked
                                ? 'fill-current text-red-500'
                                : 'text-gray-500'
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => handleCopy(message.message_content)}
                          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                          title="Copy response"
                        >
                          <IoCopyOutline className="text-xl" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isAiLoading && (
                <div className="flex items-center gap-2">
                  <img
                    src={AiImage || '/placeholder.svg'}
                    alt="AI"
                    className="w-8 h-8 rounded-full"
                  />
                  <Loader />
                </div>
              )}
            </>
          )}
        </div>

        {/* Attached file preview */}
        {attachedFile && (
          <div className="p-4 border-t bg-gray-50 dark:bg-gray-900 flex items-center gap-4">
            {previewUrl ? (
              <a href={previewUrl} target="_blank" rel="noreferrer">
                <img
                  src={previewUrl}
                  alt={attachedFile.name}
                  className="w-32 h-20 object-cover rounded-md border"
                />
              </a>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 flex items-center justify-center bg-gray-200 dark:bg-gray-800 rounded">
                  <span className="text-sm text-gray-700 dark:text-gray-200">
                    {attachedFile.name.split('.').pop()}
                  </span>
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  <div className="font-medium">{attachedFile.name}</div>
                  <div className="text-xs text-gray-500">
                    {(attachedFile.size / 1024).toFixed(1)} KB
                  </div>
                </div>
              </div>
            )}
            <div className="ml-auto">
              <button
                type="button"
                onClick={removeAttachedFile}
                className="px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
              >
                Remove
              </button>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-4 flex items-center border-t sticky bg-white dark:bg-gray-800 "
        >
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isTokenLimitExceeded()}
            className={`p-2 relative transition-colors ${
              isTokenLimitExceeded()
                ? 'text-gray-300 cursor-not-allowed dark:text-gray-600'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            <IoAttach className="text-3xl " />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden "
            accept=".txt,.doc,.docx,.pdf,.html,.jpg,.jpeg,.png,.gif,.svg,.webp"
          />

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            ref={inputRef}
            placeholder={
              isTokenLimitExceeded()
                ? 'You have reached your monthly limit.'
                : 'Type your message (Shift + Enter for new line)'
            }
            autoComplete="off"
            rows={1}
            disabled={isTokenLimitExceeded()}
            className={`flex-1 mx-2 p-3 py-5 border dark:border-gray-600 dark:placeholder:text-gray-100 rounded-lg resize-none focus:outline-none focus:ring focus:border-indigo-500 dark:bg-gray-700 dark:text-white placeholder:text-sm text-black ${
              isTokenLimitExceeded()
                ? 'opacity-50 cursor-not-allowed bg-gray-100 dark:bg-gray-900'
                : ''
            }`}
            style={{ overflow: 'hidden' }}
          />

          <button
            type="button"
            onClick={() => setIsVoiceModalOpen(true)}
            disabled={isTokenLimitExceeded()}
            className={`p-2 transition-colors ${
              isTokenLimitExceeded()
                ? 'text-gray-300 cursor-not-allowed dark:text-gray-600'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            <FaMicrophone className="text-2xl" />
          </button>

          <button
            type="submit"
            className={`ml-2 p-3 rounded-full transition-all ${
              isAiLoading || isTokenLimitExceeded()
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'text-white cursor-pointer'
            }`}
            disabled={
              isAiLoading ||
              isTokenLimitExceeded() ||
              (!input.trim() && !attachedFile)
            }
            title={
              isTokenLimitExceeded()
                ? 'You have reached your monthly limit.'
                : 'Send message'
            }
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
