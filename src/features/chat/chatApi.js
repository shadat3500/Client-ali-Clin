// features/chat/chatApi.js
import { apiSlice } from "../api/apiSlice";

export const chatApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createChat: builder.mutation({
      query: ({ model_name, message_content, attached_file }) => {
        const formData = new FormData();
        formData.append("model_name", model_name);
        formData.append("message_content", message_content);
        if (attached_file) {
          formData.append("attached_file", attached_file);
        }
        return {
          url: "/chat/create_chat/",
          method: "POST",
          body: formData,
        };
      },
    }),
    addMessageToChat: builder.mutation({
      query: ({ chatId, message_content, model_name, attached_file }) => {
        const formData = new FormData();
        formData.append("chat_id", chatId);
        formData.append("message_content", message_content);
        formData.append("model_name", model_name);
        if (attached_file) {
          formData.append("attached_file", attached_file);
        }
        return {
          url: "/chat/add_message_to_chat/",
          method: "POST",
          body: formData,
        };
      },
    }),
    getChats: builder.query({
      query: () => "/chat/get_users_chat_list/",
    }),
    getChatContents: builder.query({
      query: (chatId) => `/chat/get_a_chat_content/${chatId}/`,
    }),
    updateChatTitle: builder.mutation({
      query: ({ chatId, newTitle }) => ({
        url: `/chat/update_chat_title/${chatId}/`,
        method: "PATCH",
        body: { title: newTitle },
      }),
    }),
    deleteChat: builder.mutation({
      query: (chatId) => ({
        url: `/chat/delete_chat/${chatId}/`,
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useCreateChatMutation,
  useAddMessageToChatMutation,
  useGetChatsQuery,
  useGetChatContentsQuery,
  useUpdateChatTitleMutation,
  useDeleteChatMutation,
} = chatApi;