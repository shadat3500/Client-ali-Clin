import { useState } from "react"
import { FaTimes, FaCheck, FaFire } from "react-icons/fa"
import { useBuySubscriptionMutation } from "../features/auth/authApi"
import toast from "react-hot-toast"

export default function PricingModal({ isOpen, onClose }) {
  const [isProcessingIndividual, setIsProcessingIndividual] = useState(false)
  const [isProcessingCompany, setIsProcessingCompany] = useState(false)
  const [buySubscription] = useBuySubscriptionMutation()

  const handlePurchaseIndividual = async () => {
    setIsProcessingIndividual(true)
    try {
      const response = await buySubscription({
        subscription_plan: "individual",
      }).unwrap()

      // If there's a checkout URL from Stripe, redirect to it
      if (response.checkout_url) {
        window.location.href = response.checkout_url
      }
    } catch (error) {
      console.error("Individual subscription purchase failed:", error)
      alert("Failed to process individual subscription. Please try again.")
    } finally {
      setIsProcessingIndividual(false)
    }
  }

  const handlePurchaseCompany = async () => {
    setIsProcessingCompany(true)
    try {
      const response = await buySubscription({
        subscription_plan: "company",
      }).unwrap()

      // If there's a checkout URL from Stripe, redirect to it
      if (response.checkout_url) {
        window.location.href = response.checkout_url
      }
    } catch (error) {
      console.error("Company subscription purchase failed:", error)
      toast.error(error?.data?.Message)
    } finally {
      setIsProcessingCompany(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Choose Your Plan</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Individual Plan */}
            <div className="border rounded-xl p-6 border-gray-200 dark:border-gray-700 hover:border-blue-500 hover:shadow-md transition-all">
              <div className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-100 px-3 py-1 rounded-full text-sm font-medium w-fit mb-4">
                Individual
              </div>

              <div className="flex items-baseline mb-4">
                <span className="text-3xl font-semibold text-gray-900 dark:text-white">$</span>
                <span className="text-5xl font-bold text-gray-900 dark:text-white">65</span>
              </div>

              <p className="text-gray-600 dark:text-gray-300 mb-6">For individual Person</p>

              <button
                onClick={handlePurchaseIndividual}
                disabled={isProcessingIndividual || isProcessingCompany}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 mb-6 disabled:opacity-70"
              >
                <FaFire />
                {isProcessingIndividual ? "Processing..." : "Buy now"}
              </button>

              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <FaCheck className="text-blue-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Single user license</span>
                </li>
                <li className="flex items-start gap-2">
                  <FaCheck className="text-blue-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Lifetime updates</span>
                </li>
                <li className="flex items-start gap-2">
                  <FaCheck className="text-blue-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Secure, HIPAA-compliant data storage</span>
                </li>
              </ul>
            </div>

            {/* Company Plan */}
            <div className="border rounded-xl p-6 relative border-blue-500 ring-2 ring-blue-500 hover:shadow-md transition-all">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-bold">
                Best value
              </div>

              <div className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-100 px-3 py-1 rounded-full text-sm font-medium w-fit mb-4">
                Company Plan
              </div>

              <div className="flex items-baseline mb-4">
                <span className="text-3xl font-semibold text-gray-900 dark:text-white">$</span>
                <span className="text-5xl font-bold text-gray-900 dark:text-white">650</span>
              </div>


              <p className="text-gray-600 dark:text-gray-300 mb-6">
                For large teams, an unlimited number of library users.
              </p>

              <button
                onClick={handlePurchaseCompany}
                disabled={isProcessingCompany || isProcessingIndividual}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 mb-6 disabled:opacity-70"
              >
                <FaFire />
                {isProcessingCompany ? "Processing..." : "Buy now"}
              </button>

              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <FaCheck className="text-blue-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Add upto 10 users</span>
                </li>
                <li className="flex items-start gap-2">
                  <FaCheck className="text-blue-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Lifetime updates</span>
                </li>
                <li className="flex items-start gap-2">
                  <FaCheck className="text-blue-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Upgrade any time</span>
                </li>
                <li className="flex items-start gap-2">
                  <FaCheck className="text-blue-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Unlimited library users</span>
                </li>
                <li className="flex items-start gap-2">
                  <FaCheck className="text-blue-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Secure, HIPAA-compliant data storage</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

