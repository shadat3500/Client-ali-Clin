

import { useState } from "react"
import { Link } from "react-router-dom"
import { ImPower } from "react-icons/im"
import PricingModal from "./PricingModal.jsx"
import { useGetUserProfileQuery } from "../features/auth/authApi.js"
import { mediaUrl } from "../config"

export function Header() {
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false)
  const { data: user } = useGetUserProfileQuery()


  const openPricingModal = () => setIsPricingModalOpen(true)
  const closePricingModal = () => setIsPricingModalOpen(false)
  console.log(user?.profile_picture)
  return (
    <div className="w-full ml-auto">
      <header className="bg-primary dark:bg-gray-700 dark:text-white text-black p-2 sm:p-3 lg:p-4 flex items-center justify-between z-0 max-h-24">
        {/* Profile Section */}
        <Link to="/editProfile" className="flex items-center flex-1 min-w-0">
          <img
            src={mediaUrl(user?.profile_picture) || "/placeholder.svg"}
            alt="Profile"
            className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-full object-cover flex-shrink-0"
          />
          <div className="flex flex-col items-start ml-2 sm:ml-3 lg:ml-4 min-w-0 flex-1">
            <span className="font-bold text-sm sm:text-base md:text-lg lg:text-xl truncate max-w-full">
              {user?.name === "null" ? "Guest" : user?.name || "Guest"}
            </span>
            {/* Optional: Add user status or email for larger screens */}
            <span className="hidden md:block text-xs lg:text-sm text-gray-600 dark:text-gray-300 truncate max-w-full">
              {user?.email && user.email !== "null" ? user.email : "Welcome back"}
            </span>
          </div>
        </Link>

        {/* Get Plan Button */}
        {!user?.subscription_status && (
          <div className="flex items-center ml-2 sm:ml-4">
            <button
              onClick={openPricingModal}
              className="flex items-center bg-[#2563EA] hover:bg-[#1d4ed8] px-2 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 text-xs sm:text-sm lg:text-base font-medium text-white gap-1 sm:gap-2 rounded-lg lg:rounded-xl transition-colors duration-200 whitespace-nowrap"
            >
              <ImPower className="text-sm sm:text-base lg:text-xl text-white flex-shrink-0" />
              <span className="hidden sm:inline">Get Plan</span>
              <span className="sm:hidden">Plan</span>
            </button>
          </div>
        )}
      </header>

      {/* Pricing Modal */}
      <PricingModal isOpen={isPricingModalOpen} onClose={closePricingModal} />
    </div>
  )
}
