// VerificationPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  useResendOtpMutation,
  useVerifyOtpMutation,
} from "../../features/api/apiSlice";
import { userLoggedIn } from "../../features/auth/authSlice";
import toast from "react-hot-toast";

export default function VerificationPage() {
  const [code, setCode] = useState(new Array(4).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();

  // Get email from localStorage
  const authData = JSON.parse(localStorage.getItem("email"));
  const email = authData?.email;

  // Mask email for display
  const maskEmail = (email) => {
    if (!email) return "";
    const [username, domain] = email.split("@");
    const maskedUsername =
      username.slice(0, 3) + "*".repeat(username.length - 3);
    return `${maskedUsername}@${domain}`;
  };

  const handleInputChange = (element, index) => {
    const value = element.value.replace(/[^0-9]/g, "");
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < code.length - 1) {
      document.getElementById(`code-${index + 1}`).focus();
    }
  };

  const handleBackspace = (e, index) => {
    if (e.key === "Backspace") {
      const newCode = [...code];
      if (code[index] === "" && index > 0) {
        document.getElementById(`code-${index - 1}`).focus();
      } else {
        newCode[index] = "";
        setCode(newCode);
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 4);
    const newCode = [...code];

    pastedData.split("").forEach((char, i) => {
      if (i < newCode.length) {
        newCode[i] = char;
      }
    });

    setCode(newCode);

    const lastFilledIndex = pastedData.length - 1;
    if (lastFilledIndex >= 0 && lastFilledIndex < newCode.length) {
      document.getElementById(`code-${lastFilledIndex}`).focus();
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const otp = code.join("");
    if (otp.length !== 4) {
      setError("Please enter a valid 4-digit OTP");
      setIsLoading(false);
      return;
    }

    try {
      const response = await verifyOtp({
        email,
        otp,
      }).unwrap();
      navigate("/");
    } catch (err) {
      setError(
        err?.data?.message || "OTP verification failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      await resendOtp({ email }).unwrap();
      toast.success("OTP resent successfully. Check your email.");
    } catch (err) {
      setError(err?.data?.message || "Failed to resend OTP. Please try again.");
    }
  };

  if (!email) {
    navigate("/signUp");
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="flex flex-col items-center">
          <img
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Nil%20vyaa-01%201-s1lG2XvZDZZWuxbLHlsQtygDfSadsB.png"
            alt="Logo"
            className="h-16 w-auto mb-8"
          />
          <h2 className="text-3xl font-bold text-gray-900">OTP Verification</h2>
          <p className="mt-2 text-sm text-gray-600">
            Enter OTP Sent To {maskEmail(email)}
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-6">
          <div onPaste={handlePaste} className="flex justify-center gap-4">
            {code.map((digit, index) => (
              <input
                key={index}
                id={`code-${index}`}
                type="text"
                inputMode="numeric"
                value={digit}
                onChange={(e) => handleInputChange(e.target, index)}
                onKeyDown={(e) => handleBackspace(e, index)}
                maxLength={1}
                className="w-16 h-16 text-center text-2xl font-medium border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 !text-black"
              />
            ))}
          </div>

          {error && (
            <div className="text-sm text-red-600 text-center">{error}</div>
          )}

          <button
            type="submit"
            disabled={isLoading || isVerifying}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading || isVerifying ? "Verifying..." : "Submit"}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Didn&apos;t receive the code?{" "}
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={isResending}
                className="font-medium text-blue-600 hover:text-blue-500 disabled:opacity-50"
              >
                {isResending ? "Resending..." : "Resend OTP"}
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
