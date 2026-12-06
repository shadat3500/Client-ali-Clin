import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IoMdClose } from "react-icons/io";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { selectAccessToken } from "../../features/auth/authSlice";
import { API_BASE_URL } from "../../config";

export default function Congratulations() {
  const navigate = useNavigate();
  const location = useLocation();
  const accessToken = useSelector(selectAccessToken);

  const params = new URLSearchParams(location.search);
  const sessionId = params.get("session_id");
  const isPayment = Boolean(sessionId || params.get("dev"));
  const [status, setStatus] = useState(isPayment ? "verifying" : "done");

  // After Stripe checkout, confirm the payment with the backend (works without webhooks too).
  useEffect(() => {
    if (!isPayment) return;
    if (!sessionId || !accessToken) {
      setStatus("done");
      return;
    }
    fetch(
      `${API_BASE_URL}/subscription_app/verify_session/?session_id=${encodeURIComponent(sessionId)}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )
      .then((res) => setStatus(res.ok ? "done" : "failed"))
      .catch(() => setStatus("failed"));
  }, [isPayment, sessionId, accessToken]);

  const goNext = (e) => {
    e?.preventDefault();
    if (isPayment && accessToken) {
      // Full reload so the profile / token usage are refetched with the new plan.
      window.location.href = "/";
    } else {
      navigate("/login");
    }
  };

  const closeModal = () => {
    const from = location.state?.from?.pathname || "/";
    navigate(from);
  };

  let message = "Your password has been updated, please change your password regularly";
  if (isPayment) {
    message =
      status === "verifying"
        ? "Confirming your payment..."
        : status === "failed"
        ? "We couldn't confirm your payment yet. If you were charged, your plan will activate shortly."
        : "Your subscription is active. Enjoy unlimited access to Health Ali!";
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50" onClick={closeModal} />

      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.8 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 flex items-center justify-center z-50"
      >
        <div
          className="relative w-full max-w-xl bg-white p-6 rounded-2xl shadow-xl h-content flex flex-col items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={closeModal} className="absolute top-4 right-4 text-2xl text-red-600">
            <IoMdClose />
          </button>

          <div className="flex-1 w-full max-w-md text-center flex flex-col items-center justify-center">
            <p className="text-base my-10">{message}</p>

            <h2 className="text-4xl font-bold text-[#2F2F2F] my-10">Congratulations!</h2>

            <form onSubmit={goNext} className="space-y-6">
              <button
                type="submit"
                disabled={status === "verifying"}
                className={`w-[430px] max-w-full h-12 py-4 px-8
                     bg-gradient-to-r from-custom-blue to-custom-indigo
                text-[#FAF1E6] hover:text-white rounded-3xl text-base flex items-center justify-center hover:scale-105 duration-200 my-10 disabled:opacity-60`}
              >
                {isPayment && accessToken ? "Start Chatting" : "Login"}
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
