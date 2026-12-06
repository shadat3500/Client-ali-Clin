
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  useForgotPasswordMutation,
  useVerifyForgotPasswordOtpMutation,
} from "../../features/api/apiSlice";

export default function VerifyForgetPasswordOtpPage() {
  const [code, setCode] = useState(new Array(4).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [verifyForgotPasswordOtp] = useVerifyForgotPasswordOtpMutation();
  const [forgotPassword] = useForgotPasswordMutation();

  const authData = JSON.parse(localStorage.getItem("email"));
  const email = authData?.email;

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
    const otp = code.join("");

    if (otp.length !== 4) {
      toast.error("Please enter a valid 4-digit OTP.", { duration: 1000 });
      return;
    }

    setIsLoading(true);
    try {
      const response = await verifyForgotPasswordOtp({ email, otp }).unwrap();
      localStorage.setItem("reset_token", response.reset_token);
      toast.success("OTP verified. Set your new password.", { duration: 1500 });
      navigate("/resetPass");
    } catch (err) {
      toast.error(err?.data?.message || "Invalid OTP. Please try again.", {
        duration: 1500,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await forgotPassword({ email }).unwrap();
      toast.success("A new OTP has been sent to your email.");
    } catch (err) {
      toast.error(err?.data?.message || "Failed to resend OTP.");
    }
  };

  if (!email) {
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
          <h2 className="text-3xl font-bold text-gray-900">Enter OTP to Reset Password</h2>
          <p className="mt-2 text-sm text-gray-600">
            Please enter the 4-digit code sent to your email
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-6">
          <div
            onPaste={handlePaste}
            className="flex justify-center gap-4"
          >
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
                className="w-16 h-16 text-center text-2xl font-medium border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading ? "Verifying..." : "Verify"}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Didn&apos;t receive the code?{" "}
              <button
                type="button"
                onClick={handleResend}
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Resend OTP
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}