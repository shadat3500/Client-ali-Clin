// features/api/apiSlice.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  selectAccessToken,
  selectRefreshToken,
  tokenRefreshed,
  userLoggedOut,
} from "../auth/authSlice";
import { API_BASE_URL } from "../../config";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = selectAccessToken(getState());
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

// On 401, try the refresh token once; if that fails, log the user out.
const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401) {
    const refresh = selectRefreshToken(api.getState());
    if (refresh) {
      const refreshResult = await rawBaseQuery(
        {
          url: "/authentication_app/token/refresh/",
          method: "POST",
          body: { refresh },
        },
        api,
        extraOptions
      );
      if (refreshResult.data?.access) {
        api.dispatch(tokenRefreshed(refreshResult.data.access));
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(userLoggedOut());
      }
    } else if (selectAccessToken(api.getState())) {
      api.dispatch(userLoggedOut());
    }
  }
  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    signUp: builder.mutation({
      query: (data) => ({
        url: "/authentication_app/signup/",
        method: "POST",
        body: data,
      }),
    }),
    login: builder.mutation({
      query: (data) => ({
        url: "/authentication_app/signin/",
        method: "POST",
        body: data,
      }),
    }),
    verifyOtp: builder.mutation({
      query: (data) => ({
        url: "/authentication_app/verify_otp/",
        method: "POST",
        body: data,
      }),
    }),
    resendOtp: builder.mutation({
      query: (data) => ({
        url: "/authentication_app/resend_otp/",
        method: "POST",
        body: data,
      }),
    }),
    forgotPassword: builder.mutation({
      query: (data) => ({
        url: "/authentication_app/forgot_password/",
        method: "POST",
        body: data,
      }),
    }),
    verifyForgotPasswordOtp: builder.mutation({
      query: (data) => ({
        url: "/authentication_app/verify_forgot_password_otp/",
        method: "POST",
        body: data,
      }),
    }),
    resetPassword: builder.mutation({
      query: (data) => ({
        url: "/authentication_app/reset_password/",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useSignUpMutation,
  useLoginMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useForgotPasswordMutation,
  useVerifyForgotPasswordOtpMutation,
  useResetPasswordMutation,
} = apiSlice;
