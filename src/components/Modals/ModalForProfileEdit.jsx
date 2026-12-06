// ProfileModal.jsx
import React, { useEffect, useState } from "react";
import { IoMdCamera, IoMdClose } from "react-icons/io";
import { FiEdit2 } from "react-icons/fi";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { calcLength, motion } from "framer-motion";
import toast from "react-hot-toast";
import { userUpdated } from "../../features/auth/authSlice";
import { useDispatch, useSelector } from "react-redux";
import userImage from "../../assets/file (5).png";
import {
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
} from "../../features/auth/authApi";
import { mediaUrl } from "../../config";

const ProfileModal = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempData, setTempData] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Access user data from Redux state
  const user = useSelector((state) => state.auth.user);

  // Fetch user profile using RTK Query
  const {
    data: userProfile,
    isLoading,
    error,
    refetch,
  } = useGetUserProfileQuery();
  // RTK Query hook for updating profile
  const [updateUserProfile, { isLoading: isUpdating }] =
    useUpdateUserProfileMutation();

  // Initialize tempData and previewImage only once when userProfile is first fetched
  useEffect(() => {
    if (userProfile && !tempData) {
      // Only set tempData and previewImage if they haven't been set yet
      setTempData({ ...userProfile });
      setPreviewImage(
        userProfile?.profile_picture
          ? mediaUrl(userProfile.profile_picture)
          : null
      );

      // Only dispatch userUpdated if the Redux store doesn't already have the user data
      if (!user || user.id !== userProfile.id) {
        dispatch(userUpdated(userProfile));
      }
    }
  }, [userProfile, user, dispatch, tempData]);

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setTempData({ ...tempData, profile_picture: file });
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  // Handle profile save
  const handleSave = async () => {
    try {
      // Create FormData object for the request
      const formData = new FormData();
      formData.append("name", tempData.name);

      // Only append the profile picture if it has been updated (i.e., it's a File object)
      if (tempData.profile_picture instanceof File) {
        formData.append("profile_picture", tempData.profile_picture);
      }

      // Call the updateUserProfile mutation
      const updatedProfile = await updateUserProfile(formData).unwrap();

      // Update Redux store with the new profile data
      dispatch(userUpdated(updatedProfile));
      toast.success("Profile updated successfully!");
      refetch();
      setIsEditing(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update profile.");
    }
  };

  // Handle cancel action
  const handleCancel = () => {
    setTempData({ ...userProfile });
    setPreviewImage(
      userProfile?.profile_picture
        ? mediaUrl(userProfile.profile_picture)
        : null
    );
    setIsEditing(false);
    navigate(-1);
  };

  // Loading and error states
  if (isLoading) return <div>Loading...</div>;
  if (error)
    return (
      <div>Error: {error?.data?.message || "Failed to load profile."}</div>
    );


  return (
    <div className="px-10 lg:px-20">
      <div>
        <div className="flex flex-col md:flex-row gap-8 pt-20">
          {/* Left Column - Profile Image */}
          <div className="flex flex-col items-center space-y-4">
            <div className="relative dark:text-white text-black">
              <img
                src={previewImage || userImage}
                alt="Profile"
                className="w-48 h-48 rounded-full object-cover"
              />
              <label
                className={`absolute bottom-2 right-2 p-2 rounded-full bg-white shadow-lg cursor-pointer dark:bg-gray-700 dark:text-white ${
                  !isEditing && "opacity-50 cursor-not-allowed"
                }`}
              >
                <IoMdCamera className="w-5 h-5" />
                <input
                  type="file"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={!isEditing}
                  accept="image/*"
                />
              </label>
            </div>
          </div>

          {/* Right Column - Form Fields */}
          <div className="flex-1 space-y-6 dark:text-white text-black">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white">
                Full Name
              </label>
              <input
                type="text"
                defaultValue={tempData?.name === "null" ? "Guest" : tempData?.name}
                onChange={(e) =>
                  setTempData({ ...tempData, name: e.target.value })
                }
                placeholder="Please enter your full name."
                disabled={!isEditing}
                className="w-full px-4 py-3 rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 dark:bg-gray-700 "
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white">
                Subscription Type
              </label>
              <input
                type="text"
                value={tempData?.subscription_status || "Subscription Type"}
                disabled
                className="w-full px-4 py-3 rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="flex gap-4">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    disabled={isUpdating}
                    className={`w-40 text-center py-3 px-4 rounded-full text-white font-medium ${
                      isUpdating
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-custom-blue to-custom-indigo"
                    }`}
                  >
                    {isUpdating ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={handleCancel}
                    className="w-40 text-center py-3 px-4 rounded-full text-gray-700 font-medium border border-gray-300 hover:bg-gray-100 dark:bg-gray-700 dark:text-white"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-40 text-center py-3 px-4 rounded-full text-white font-medium bg-gradient-to-r from-custom-blue to-custom-indigo"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
