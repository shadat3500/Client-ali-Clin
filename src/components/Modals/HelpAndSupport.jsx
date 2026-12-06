import React from "react";
import { useForm } from "react-hook-form";
import { IoMdClose } from "react-icons/io";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useSendFeedbackMutation } from "../../features/auth/authApi";

export const ModalForHelpAndSupport = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const navigate = useNavigate();
  const location = useLocation();

  // RTK Query Mutation
  const [sendFeedback, { isLoading }] = useSendFeedbackMutation();

  const onSubmit = async (data) => {
    try {
      const response = await sendFeedback({
        email: data.email,
        query: data.description,
      }).unwrap();
      toast.success(response?.Message || "Feedback submitted successfully!");
      reset(); // Reset form fields
    } catch (error) {
      console.error("Feedback submission failed:", error);
      toast.error("Failed to send feedback. Please try again.", {
        duration: 1000,
      });
    }
  };

  const onClose = () => {
    const from = location.state?.from?.pathname || "/";
    navigate(-1); // Navigate back when closing the modal
  };

  return (
    <div className="px-4 lg:px-20 mt-4">
      {/* Modal */}
      <div>

        {/* Modal Heading */}
        <h2 className="text-xl font-semibold mb-6">Help & Support</h2>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
              Your Email
            </label>
            <input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              })}
              className="w-full px-4 py-2 rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white focus:border-transparent text-black"
              placeholder="Enter Email"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Description Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
              Description
            </label>
            <textarea
              {...register("description", {
                required: "Description is required",
              })}
              rows={4}
              className="w-full px-4 py-2 rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-black"
              placeholder="Enter your query or feedback"
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
         <div className="flex justify-end">
         <button
            type="submit"
            className="w-40 text-center py-2 px-4 bg-[#2563EA] text-white font-medium rounded-md"
            disabled={isLoading}
          >
            {isLoading ? "Sending..." : "Send"}
          </button>
         </div>
        </form>
      </div>
    </div>
  );
};
