// features/api/authApi.js
import { apiSlice } from './../api/apiSlice';

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Example endpoint that requires authorization
    getUserProfile: builder.query({
      query: () => ({
        url: "/authentication_app/user_profile/",
        method: "GET",
      }),
    }),
    updateUserProfile: builder.mutation({
      query: (data) => ({
        url: "/authentication_app/user_profile/",
        method: "PATCH",
        body: data,
      }),
    }),
    // New endpoint for fetching user login logs
    getUserLog: builder.query({
      query: () => ({
        url: "/authentication_app/settings/user_log/",
        method: "GET",
      }),
    }),
    sendFeedback: builder.mutation({
      query: (feedbackData) => ({
        url: "/terms_and_support/support/",
        method: "POST",
        body: feedbackData,
      }),
    }),
    // New endpoints for user management
    inviteUser: builder.mutation({
      query: (data) => ({
        url: "/company_user_management/add_user/",
        method: "POST",
        body: data,
      }),
      // Invalidate the getAllInvitedUsers cache when a new user is invited
      invalidatesTags: ["InvitedUsers"],
    }),
    getAllInvitedUsers: builder.query({
      query: () => ({
        url: "/company_user_management/user_list/",
        method: "GET",
      }),
      providesTags: ["InvitedUsers"],
    }),
    removeInvitedUser: builder.mutation({
      query: (userId) => ({
        url: "/company_user_management/remove_user_from_company/",
        method: "DELETE",
        body: { user_id: userId },
      }),
      invalidatesTags: ["InvitedUsers"],
    }),
    termsAndConditions: builder.query({
      query: () => ({ url: "/terms_and_support/terms/", method: "GET" }),

      providesTags: ["TermsAndConditions"],

    }),
    // New endpoint for buying subscription
    buySubscription: builder.mutation({
      query: (data) => ({
        url: "/subscription/buy_subscription/",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const { useGetUserProfileQuery, useUpdateUserProfileMutation, useGetUserLogQuery, useSendFeedbackMutation, useInviteUserMutation, useGetAllInvitedUsersQuery, useRemoveInvitedUserMutation, useTermsAndConditionsQuery, useBuySubscriptionMutation } = authApi;