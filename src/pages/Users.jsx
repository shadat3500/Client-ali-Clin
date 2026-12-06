;

import { useState } from "react";

import toast from "react-hot-toast";
import { FaTrash, FaUserPlus } from "react-icons/fa";
import {
  useGetAllInvitedUsersQuery,
  useInviteUserMutation,
  useRemoveInvitedUserMutation,
} from "../features/auth/authApi";

function UserList() {
  const [inviteEmail, setInviteEmail] = useState("");
  const [removingUserId, setRemovingUserId] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const {
    data: invitedUsers,
    isLoading,
    isError,
    error,
  } = useGetAllInvitedUsersQuery();

  const [inviteUser, { isLoading: isInviting }] = useInviteUserMutation();
  const [removeUser, { isLoading: isRemoving }] =
    useRemoveInvitedUserMutation();

  const handleInvite = async (e) => {
    e.preventDefault();
    if (inviteEmail.trim()) {
      try {
        await inviteUser({ email: inviteEmail }).unwrap();
        setInviteEmail("");
        toast.success("User invited successfully!");
      } catch (err) {
        console.log(err.data.Message);
        toast.error(err.data.Message || "Failed to invite user");
      }
    }
  };

  const openConfirmModal = (userId) => {
    setRemovingUserId(userId);
    setShowConfirmModal(true);
  };

  const closeConfirmModal = () => {
    setShowConfirmModal(false);
    setRemovingUserId(null);
  };

  const handleRemove = async () => {
    if (!removingUserId) return;

    try {
      await removeUser(removingUserId).unwrap();
      toast.success("User removed successfully!");
      closeConfirmModal();
    } catch (err) {
      console.error("Failed to remove user:", err);
      toast.error(err.data?.Message || "Failed to remove user");
      closeConfirmModal();
    }
  };

  // Function to get the first letter of the email for the avatar
  const getInitial = (email) => {
    return email ? email.charAt(0).toUpperCase() : "?";
  };

  // Function to format the date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  return (
    <div className="p-6 lg:px-20 w-full mx-auto bg-primary text-black dark:bg-gray-800 dark:text-white min-h-screen">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>

      {/* Invite Form */}
      <form onSubmit={handleInvite} className="flex gap-4 mb-8">
        <input
          type="email"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="Invite others by email"
          className="flex-1 px-4 py-2 border-2 border-blue-100 rounded-lg focus:outline-none focus:border-blue-500 dark:bg-gray-600 dark:text-white dark:border-gray-500"
          required
        />
        <button
          type="submit"
          disabled={isInviting}
          className="px-8 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors dark:bg-blue-600 dark:hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
        >
          <FaUserPlus />
          {isInviting ? "Inviting..." : "Invite"}
        </button>
      </form>

      {/* Loading and Error States */}
      {isLoading && <div className="text-center py-4">Loading users...</div>}
      {isError && (
        <div className="text-center py-4 text-red-500">
          Error loading users: {error?.data?.message || "Unknown error"}
        </div>
      )}

      {/* User Table */}
      {invitedUsers && invitedUsers.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white dark:bg-gray-700 rounded-lg overflow-hidden">
            <thead className="bg-gray-100 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Invited On
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Token
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
              {invitedUsers.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center font-medium">
                        {getInitial(user.email)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        user.invition_status === "accepted"
                          ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
                      }`}
                    >
                      {user.invition_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {formatDate(user.invited_on)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300 truncate max-w-xs">
                    {user.token}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !isLoading && (
          <div className="text-center py-8 bg-white dark:bg-gray-700 rounded-lg">
            <p className="text-gray-500 dark:text-gray-300">
              No users have been invited yet.
            </p>
          </div>
        )
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Confirm Removal
            </h3>
            <p className="text-gray-500 dark:text-gray-300 mb-6">
              Are you sure you want to remove this user? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={closeConfirmModal}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleRemove}
                disabled={isRemoving}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-70 flex items-center gap-2"
              >
                {isRemoving ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserList;
