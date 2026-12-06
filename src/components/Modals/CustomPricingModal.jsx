import { useState } from "react"
import { FaTimes, FaUser, FaFire } from "react-icons/fa"
import { useBuySubscriptionMutation } from "../../features/auth/authApi"
import toast from "react-hot-toast"

export default function CustomPricingModal({ isOpen, onClose }) {
  const [userCount, setUserCount] = useState(10)
  const [isProcessing, setIsProcessing] = useState(false)
  const [buySubscription] = useBuySubscriptionMutation()

  // Calculate the payable amount based on user count
  const pricePerUser = 49
  const totalAmount = userCount * pricePerUser

  const handlePurchase = async () => {
    setIsProcessing(true)
    try {
      const response = await buySubscription({
        subscription_plan: "custom",
        user_count: userCount,
        amount: totalAmount,
      }).unwrap()

      // If there's a checkout URL from Stripe, redirect to it
      if (response.checkout_url) {
        window.location.href = response.checkout_url
      }
    } catch (error) {
      console.error("Custom subscription purchase failed:", error)
      toast.error(error?.data?.Message || "Failed to process payment. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add User</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">User</h3>
              <div className="flex items-center border rounded-md p-2 w-fit">
                <FaUser className="mr-2 text-gray-700 dark:text-gray-300" />
                <input
                  type="number"
                  value={userCount}
                  onChange={(e) => setUserCount(Math.max(1, Number.parseInt(e.target.value) || 1))}
                  className="w-16 bg-transparent text-black dark:text-white outline-none"
                  min="1"
                />
              </div>
            </div>

            <div className="border rounded-md p-4">
              <h3 className="text-lg font-medium mb-3 text-gray-900 dark:text-white">Money payable:</h3>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {userCount} × {pricePerUser} = {totalAmount}
              </p>
            </div>

            <button
              onClick={handlePurchase}
              disabled={isProcessing}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 px-4 rounded-full font-medium flex items-center justify-center gap-2 disabled:opacity-70"
            >
              <FaFire className="text-white" />
              {isProcessing ? "Processing..." : "Buy now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

