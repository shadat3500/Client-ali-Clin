

import { useState, useEffect, useCallback, useRef } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { IoEllipsisVertical } from "react-icons/io5"
import { LuArrowLeftToLine, LuArrowRightToLine, LuHistory } from "react-icons/lu"
import { FaHistory } from "react-icons/fa"
import { format, isToday, isYesterday } from "date-fns"
import { useGetChatsQuery, useDeleteChatMutation, useUpdateChatTitleMutation } from "../features/chat/chatApi"
import { useSelector } from "react-redux"
import toast from "react-hot-toast"
import { Instructions } from "./Instruction"
import { useGetUserProfileQuery } from "../features/auth/authApi"

export function SidebarRight({ isSidebarOpen, setIsSidebarOpen, closeBothSidebars }) {
  const token = useSelector((state) => state.auth.accessToken)
  const { data: user } = useGetUserProfileQuery(undefined, { skip: !token })
  const { data: chats = [], isLoading, refetch } = useGetChatsQuery(undefined, { skip: !token })

  const [renameChat] = useUpdateChatTitleMutation()
  const [deleteChat] = useDeleteChatMutation()
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("")
  const [filter, setFilter] = useState("all")
  const [showDropdown, setShowDropdown] = useState(null)
  const [editChatId, setEditChatId] = useState(null)
  const [editTitle, setEditTitle] = useState("")
  const [dropdownPositions, setDropdownPositions] = useState({})
  const navigate = useNavigate()
  const dropdownRef = useRef(null)
  const buttonRefs = useRef({})
  const dropdownRefs = useRef({})

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!event.target.closest(".dropdown-container")) {
        setShowDropdown(null)
      }
    }
    document.addEventListener("mousedown", handleOutsideClick)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
    }
  }, [])

  const calculateDropdownPosition = useCallback((chatId) => {
    const buttonRef = buttonRefs.current[chatId]
    const dropdownRef = dropdownRefs.current[chatId]

    if (!buttonRef || !dropdownRef) return "bottom"

    const buttonRect = buttonRef.getBoundingClientRect()
    const dropdownRect = dropdownRef.getBoundingClientRect()
    const viewportHeight = window.innerHeight

    const spaceBelow = viewportHeight - buttonRect.bottom
    const spaceAbove = buttonRect.top
    const buffer = 8
    const needsSpaceBelow = dropdownRect.height + buffer

    const position = spaceBelow >= needsSpaceBelow ? "bottom" : "top"
    setDropdownPositions((prev) => ({ ...prev, [chatId]: position }))
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      if (showDropdown) {
        calculateDropdownPosition(showDropdown)
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [showDropdown, calculateDropdownPosition])

  const handleDropdownToggle = (chatId) => {
    if (showDropdown === chatId) {
      setShowDropdown(null)
    } else {
      setShowDropdown(chatId)
      requestAnimationFrame(() => calculateDropdownPosition(chatId))
    }
  }

  const handleToggle = () => {
    setIsSidebarOpen()
  }

  const groupChatsByDate = (chats) => {
    const sortedChats = [...(chats?.data || [])].sort((a, b) => {
      return new Date(b.timestamp) - new Date(a.timestamp)
    })

    const groupedChats = {
      today: [],
      yesterday: [],
      other: {},
    }

    sortedChats.forEach((chat) => {
      const chatDate = new Date(chat.timestamp)
      if (isToday(chatDate)) {
        groupedChats.today.push(chat)
      } else if (isYesterday(chatDate)) {
        groupedChats.yesterday.push(chat)
      } else {
        const formattedDate = format(chatDate, "yyyy-MM-dd")
        if (!groupedChats.other[formattedDate]) {
          groupedChats.other[formattedDate] = []
        }
        groupedChats.other[formattedDate].push(chat)
      }
    })

    return groupedChats
  }

  const groupedChats = groupChatsByDate(chats)

  const handleSaveEdit = async () => {
    if (editTitle.trim() === "") {
      toast.error("Chat name cannot be empty!", { duration: 1000 })
      return
    }

    try {
      await renameChat({ chatId: editChatId, newTitle: editTitle }).unwrap()
      toast.success("Chat renamed successfully!", { duration: 1000 })
      setEditChatId(null)
      setEditTitle("")
      refetch()
    } catch (error) {
      console.error("Error renaming chat:", error)
      toast.error("Failed to rename chat. Please try again.", {
        duration: 1000,
      })
    }
  }

  const handleDeleteChat = async (chatId) => {
    try {
      await deleteChat(chatId)
      toast.success("Chat deleted successfully!", { duration: 1000 })
      setShowDropdown(null)
      refetch()
      if (chatId === window.location.pathname.split("/").pop()) {
        navigate("/")
      }
    } catch (error) {
      console.error("Error deleting chat:", error)
      toast.error("Failed to delete chat.", { duration: 1000 })
    }
  }

  const isChatEmpty = (groupedChats) => {
    const { today, yesterday, other } = groupedChats
    return today.length === 0 && yesterday.length === 0 && Object.keys(other).every((key) => other[key].length === 0)
  }

  const searchChats = (chats) => {
    return chats?.data?.filter((chat) => {
      const matchesFilter =
        filter === "all" || (filter === "pinned" && chat.is_pinned) || (filter === "saved" && chat.is_saved)

      const matchesSearch =
        debouncedSearchTerm === "" || chat.title?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())

      return matchesFilter && matchesSearch
    })
  }

  const filteredTodayChats = searchChats({ data: groupedChats.today })
  const filteredYesterdayChats = searchChats({ data: groupedChats.yesterday })
  const filteredOtherChats = Object.keys(groupedChats.other).reduce((acc, date) => {
    acc[date] = searchChats({ data: groupedChats.other[date] })
    return acc
  }, {})

  const handleSelectInstruction = (instruction) => {
    if (window.setInputValue) {
      window.setInputValue(instruction)
    }
  }

  const renderChatItem = (chat) => (
    <div key={chat.id} className="relative flex items-center group dropdown-container mb-1">
      {editChatId === chat.id ? (
        <div className="flex items-center w-full pr-2 sm:pr-5 space-x-1 sm:space-x-2">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="p-1 sm:p-2 rounded-md border border-gray-300 w-full text-xs sm:text-sm dark:text-gray-700"
            autoFocus
          />
          <button
            className="p-1 sm:p-2 bg-[#2563EA] text-white rounded text-xs sm:text-sm whitespace-nowrap"
            onClick={handleSaveEdit}
          >
            Save
          </button>
        </div>
      ) : (
        <>
          <NavLink
            to={`/chat/${chat.id}`}
            className={({ isActive }) =>
              `flex-grow text-left p-1 sm:p-2 rounded-md transition-colors mx-1 text-xs sm:text-sm lg:text-base ${
                isActive
                  ? "bg-indigo-100 dark:text-black dark:bg-gray-500 font-bold"
                  : "hover:bg-gray-100 dark:hover:bg-gray-500 dark:hover:text-white"
              }`
            }
          >
            <span className="block truncate">{chat?.title || "Untitled Chat"}</span>
          </NavLink>

          <button
            ref={(el) => (buttonRefs.current[chat.id] = el)}
            className="absolute right-0 top-1/2 -translate-y-1/2 p-1 sm:p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            onClick={() => handleDropdownToggle(chat.id)}
          >
            <IoEllipsisVertical className="text-sm sm:text-base" />
          </button>

          {showDropdown === chat.id && (
            <div
              ref={(el) => (dropdownRefs.current[chat.id] = el)}
              className={`absolute right-2 sm:right-5 bg-white dark:bg-gray-700 shadow-lg rounded-lg z-50 w-32 sm:w-40 ${
                dropdownPositions[chat.id] === "top" ? "bottom-[calc(100%+0.5rem)]" : "top-[calc(100%-0.5rem)]"
              }`}
            >
              <button
                onClick={() => {
                  setEditChatId(chat.id)
                  setEditTitle(chat.title || "Untitled Chat")
                  setShowDropdown(null)
                }}
                className="flex items-center space-x-1 sm:space-x-2 p-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 w-full rounded-t-lg text-xs sm:text-sm"
              >
                <span>🖋️</span>
                <span>Rename</span>
              </button>
              <button
                onClick={() => handleDeleteChat(chat.id)}
                className="flex items-center space-x-1 sm:space-x-2 p-2 text-gray-700 dark:text-gray-200 hover:bg-red-100 dark:hover:bg-red-600 hover:text-red-500 dark:hover:text-red-100 w-full rounded-b-lg text-xs sm:text-sm"
              >
                <span>🗑️</span>
                <span>Delete</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden" onClick={closeBothSidebars} />
      )}

      {/* Sidebar Toggle Icon (when closed) */}
      {!isSidebarOpen && (
        <div className="fixed top-4 right-4 z-50 ">
          <button
            onClick={handleToggle}
            className="p-2 sm:p-3 bg-[#2563EA] hover:bg-[#1d4ed8] text-white rounded-lg shadow-lg transition-colors duration-200 relative top-10 lg:top-0"
            title="Open History"
          >
            <LuHistory className="text-lg xl:text-xl " />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:static z-40 top-0 bottom-0 h-screen transition-all duration-300 ${
          isSidebarOpen ? "right-0 w-64 sm:w-72 md:w-80 lg:w-64" : "-right-full lg:right-0 lg:w-16"
        } bg-primary dark:bg-gray-700 dark:text-white`}
      >
        {/* Header Section */}
        <div className="flex items-center justify-between py-2 sm:py-4 lg:py-6 px-2 sm:px-4 dark:bg-gray-700 bg-primary border-b border-gray-200 dark:border-gray-600">
          {isSidebarOpen && (
            <>
              <h1 className="font-bold text-lg sm:text-xl lg:text-2xl dark:text-white text-black">History</h1>
              <button
                onClick={handleToggle}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
                title="Close History"
              >
                <LuArrowRightToLine className="text-lg xl:text-xl dark:text-white text-black" />
              </button>
            </>
          ) }
        </div>


        {/* Sidebar Content */}
        <div className="flex flex-col h-full overflow-hidden pt-4">
          <div className="flex-grow overflow-y-auto">
            <div className="bg-primary dark:bg-gray-700 dark:text-white w-full">
              <div className="px-2 sm:px-3 lg:px-4">
                {isSidebarOpen && (
                  <>
                    {/* Search Input */}
                    <div className="mb-3 sm:mb-4">
                      <input
                        type="text"
                        placeholder="Search chats..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 sm:p-3 rounded-md border border-gray-300 dark:bg-gray-600 dark:border-gray-500 dark:text-white text-black text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Chat History */}
                    {user && (
                      <div>
                        <div className="space-y-2 sm:space-y-4 h-[calc(100vh-300px)] sm:h-[calc(100vh-350px)] lg:h-[calc(100vh-400px)] overflow-y-auto mt-2 sm:mt-4">
                          {isChatEmpty(groupedChats) ? (
                            <p className="text-gray-500 text-center dark:text-white text-sm sm:text-base">
                              No chats found.
                            </p>
                          ) : (
                            <div className="text-gray-700 dark:text-white">
                              {/* Today Section */}
                              {filteredTodayChats?.length > 0 && (
                                <div className="mb-3 sm:mb-4">
                                  <h2 className="text-gray-700 dark:text-white font-semibold text-sm sm:text-base lg:text-lg mb-2">
                                    Today
                                  </h2>
                                  {filteredTodayChats.map(renderChatItem)}
                                </div>
                              )}

                              {/* Yesterday Section */}
                              {filteredYesterdayChats?.length > 0 && (
                                <div className="mb-3 sm:mb-4">
                                  <h2 className="text-gray-700 font-semibold text-sm sm:text-base lg:text-lg dark:text-white mb-2">
                                    Yesterday
                                  </h2>
                                  {filteredYesterdayChats.map(renderChatItem)}
                                </div>
                              )}

                              {/* Other Dates */}
                              {Object.entries(filteredOtherChats).map(
                                ([date, chats]) =>
                                  chats?.length > 0 && (
                                    <div key={date} className="mb-3 sm:mb-4">
                                      <h2 className="text-gray-700 dark:text-white font-semibold text-sm sm:text-base lg:text-lg mb-2">
                                        {format(new Date(date), "MMM dd, yyyy")}
                                      </h2>
                                      {chats.map(renderChatItem)}
                                    </div>
                                  ),
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
