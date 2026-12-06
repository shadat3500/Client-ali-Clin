// components/LoginInfo.jsx
import React from "react";
import { format } from "date-fns";
import { useGetUserLogQuery } from "../features/auth/authApi";

const LoginInfo = () => {
  // Fetch user log data using RTK Query
  const { data: loginData, isLoading, error } = useGetUserLogQuery();

  // Handle loading state
  if (isLoading) {
    return (
      <div className="p-6 lg:px-20 w-full mx-auto">
        <h2 className="text-xl font-semibold mb-4">Log In Info</h2>
        <p>Loading...</p>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="p-6 lg:px-20 w-full mx-auto">
        <h2 className="text-xl font-semibold mb-4">Log In Info</h2>
        <p className="text-red-500">
          Error: {error?.data?.message || "Failed to load login info."}
        </p>
      </div>
    );
  }

  // Handle empty data state
  if (!loginData || loginData.length === 0) {
    return (
      <div className="p-6 lg:px-20 w-full mx-auto">
        <h2 className="text-xl font-semibold mb-4">Log In Info</h2>
        <p>No login activity found.</p>
      </div>
    );
  }

  // Transform the API data to match the expected format
  const transformedData = loginData.map((login) => {
    const timestamp = new Date(login.timestamp);
    return {
      ...login,
      loginTime: format(timestamp, "HH:mm:ss"), // e.g., "March 23, 2025"
      loginDate: format(timestamp, "MMMM dd, yyyy"), // e.g., "12:59:52"
    };
  });

  return (
    <div className="p-6 lg:px-20 w-full mx-auto">
      <h2 className="text-xl font-semibold mb-4">Log In Info</h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3 pr-6 font-medium">IP Address</th>
              <th className="text-left py-3 pr-6 font-medium">User</th>
              <th className="text-left py-3 font-medium">Login Date</th>
              <th className="text-left py-3 pr-6 font-medium">Login Time</th>
              <th className="text-left py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {transformedData.map((login, index) => (
              <tr key={index} className="border-b">
                <td className="py-3 pr-6">{login.ip_address}</td>
                <td className="py-3 pr-6">{login.user}</td>
                <td className="py-3">{login.loginDate}</td>
                <td className="py-3 pr-6">{login.loginTime}</td>
                <td className="py-3">{login.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LoginInfo;