import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { IoMoon, IoSunny } from 'react-icons/io5';
import { LuArrowLeftToLine, LuLogOut } from 'react-icons/lu';
import {
  CgDarkMode,
  CgPushChevronLeft,
  CgPushChevronRight,
} from 'react-icons/cg';
import { FaQuestion, FaUserPlus, FaBars } from 'react-icons/fa6';
import darkLogo from '../assets/Group 1597882096.png';
import { ImPower } from 'react-icons/im';
import { useDispatch, useSelector } from 'react-redux';
import { userLoggedOut } from '../features/auth/authSlice';
import { useGetChatsQuery } from '../features/chat/chatApi';
import { useChat } from '../context/ChatContext';
import { FaHandsHelping } from 'react-icons/fa';
import { useGetTokensQuery } from '../features/token/token';
import { SidebarOpen } from 'lucide-react';

export function Sidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  closeBothSidebars,
}) {
  const user = useSelector((state) => state.auth.user);
  const accessToken = useSelector((state) => state.auth.accessToken);
  const dispatch = useDispatch();
  const [dark, setDark] = useState(false);
  const navigate = useNavigate();
  const { refetch } = useGetChatsQuery(undefined, { skip: !accessToken });
  const { data: token } = useGetTokensQuery();

  const { handleClearId } = useChat();

  useEffect(() => {
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode === 'true') {
      setDark(true);
      document.body.classList.add('dark');
    } else {
      setDark(false);
      document.body.classList.remove('dark');
    }
  }, []);

  const darkModeHandler = () => {
    const newMode = !dark;
    setDark(newMode);
    document.body.classList.toggle('dark', newMode);
    localStorage.setItem('darkMode', newMode);
  };

  const handleNewChat = () => {
    handleClearId();
    navigate('/');
  };

  const handleLogOut = () => {
    dispatch(userLoggedOut());
    navigate('/login');
  };

  const handleToggle = () => {
    setIsSidebarOpen();
  };

  const maxTokens = token?.limit || 1500000;
  const usagePercentage = (token?.total_usage / maxTokens) * 100;
  const remainingPercentage = 100 - usagePercentage;

  // Determine color based on remaining tokens
  const getColor = () => {
    if (remainingPercentage > 50)
      return { bg: 'bg-green-500', text: 'text-green-500' };
    if (remainingPercentage > 20)
      return { bg: 'bg-yellow-500', text: 'text-yellow-500' };
    return { bg: 'bg-red-500', text: 'text-red-500' };
  };

  const color = getColor();

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={closeBothSidebars}
        />
      )}

      {/* Sidebar Toggle Icon (when closed) */}
      {!isSidebarOpen && (
        <div className="fixed top-4 left-4 z-50 ">
          <button
            onClick={handleToggle}
            className="p-2 sm:p-3 bg-[#2563EA] hover:bg-[#1d4ed8] text-white rounded-lg shadow-lg transition-colors duration-200 relative top-10 lg:top-0"
            title="Open Menu"
          >
            <FaBars className="text-lg sm:text-xl" />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:static z-50 top-0 bottom-0 h-screen transition-all duration-300 ${
          isSidebarOpen
            ? 'left-0 w-64 sm:w-72 md:w-80 lg:w-64'
            : '-left-full lg:left-0 lg:w-16'
        } bg-primary dark:bg-gray-700 dark:text-white`}
      >
        {/* Header Section */}
        <div className="flex items-center justify-between py-2 sm:py-4 lg:py-6 px-2 sm:px-4 dark:bg-gray-700 bg-primary border-b border-gray-200 dark:border-gray-600">
          {isSidebarOpen ? (
            <>
              <Link to="/home">
                <img
                  className="h-10 w-8 sm:h-12 sm:w-10 md:h-16 md:w-12 lg:h-[60px] lg:w-12"
                  src={darkLogo || '/placeholder.svg'}
                  alt="Logo"
                />
              </Link>
              <button
                onClick={handleToggle}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
                title="Close Menu"
              >
                <CgPushChevronLeft className="text-lg xl:text-xl text-black dark:text-white" />
              </button>
            </>
          ) : (
            <div className="hidden lg:flex justify-center w-full">
              <button
                onClick={handleToggle}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
                title="Open Menu"
              >
                <CgPushChevronRight className="text-lg xl:text-xl text-black dark:text-white" />
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Content */}
        <div className="flex flex-col h-full overflow-hidden pt-4">
          <div className="flex-grow overflow-y-auto px-2 sm:px-3 lg:px-4">
            {isSidebarOpen && (
              <div className="bg-primary dark:bg-gray-700 dark:text-white w-full">
                {/* New Chat Button */}
                <button
                  className="w-full py-2 sm:py-3 px-3 sm:px-4 rounded-md bg-[#2563EA] hover:bg-[#1d4ed8] text-white text-center text-sm sm:text-base font-semibold flex items-center justify-center mb-4 sm:mb-6 transition-colors"
                  onClick={handleNewChat}
                >
                  <span className="text-lg sm:text-xl mr-2">+</span>
                  <span>New Chat</span>
                </button>

                {/* Dark Mode Toggle */}
                <button
                  onClick={darkModeHandler}
                  className="relative h-10 sm:h-12 transition-colors duration-300 ease-in-out w-full mb-4 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-md p-2"
                >
                  <div className="flex items-center justify-between gap-2 sm:gap-4">
                    <div className="flex items-center gap-1 sm:gap-2 dark:text-white text-black">
                      <CgDarkMode className="text-xl sm:text-2xl lg:text-3xl" />
                      <p className="text-xs sm:text-sm lg:text-base">
                        {dark ? 'Dark' : 'Light'}
                      </p>
                    </div>
                    <div className="relative flex items-center w-12 sm:w-16 lg:w-20 h-6 sm:h-8 lg:h-10 rounded-full bg-gradient-to-r from-blue-400 to-gray-300 p-1">
                      <div
                        className={`absolute inset-y-1 left-1 w-6 sm:w-8 lg:w-10 rounded-l-full transition-opacity duration-300 flex items-center justify-center ${
                          dark ? 'opacity-50' : 'opacity-100 bg-blue-400'
                        }`}
                      >
                        <IoSunny
                          size={12}
                          className={`sm:text-sm lg:text-base ${
                            dark ? 'text-white' : 'text-white'
                          }`}
                        />
                      </div>
                      <div
                        className={`absolute inset-y-1 right-1 w-6 sm:w-8 lg:w-10 rounded-r-full transition-opacity duration-300 flex items-center justify-center ${
                          dark ? 'opacity-100 bg-gray-400' : 'opacity-50'
                        }`}
                      >
                        <IoMoon
                          size={10}
                          className={`sm:text-sm lg:text-sm ${
                            dark ? 'text-white' : 'text-white'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </button>

                {/* Navigation Links */}
                <nav className="space-y-1 sm:space-y-2">
                  <NavLink
                    to="/manageSubscription"
                    className={({ isActive }) =>
                      `flex items-center px-2 sm:px-3 lg:px-4 py-2 sm:py-3 transition-colors text-xs sm:text-sm lg:text-base rounded-md ${
                        isActive
                          ? 'bg-[#2563EA] text-white'
                          : 'dark:bg-transparent dark:text-white text-black hover:bg-gray-100 dark:hover:bg-gray-600'
                      }`
                    }
                  >
                    <ImPower className="text-base sm:text-lg lg:text-xl flex-shrink-0" />
                    <span className="ml-2 sm:ml-3 truncate">
                      Manage Subscription
                    </span>
                  </NavLink>

                  <NavLink
                    to="/users"
                    className={({ isActive }) =>
                      `flex items-center px-2 sm:px-3 lg:px-4 py-2 sm:py-3 transition-colors text-xs sm:text-sm lg:text-base rounded-md ${
                        isActive
                          ? 'bg-[#2563EA] text-white'
                          : 'dark:bg-transparent dark:text-white text-black hover:bg-gray-100 dark:hover:bg-gray-600'
                      }`
                    }
                  >
                    <FaUserPlus className="text-base sm:text-lg lg:text-xl flex-shrink-0" />
                    <span className="ml-2 sm:ml-3 truncate">Users</span>
                  </NavLink>

                  <NavLink
                    to="/helpAndSupport"
                    className={({ isActive }) =>
                      `flex items-center px-2 sm:px-3 lg:px-4 py-2 sm:py-3 transition-colors text-xs sm:text-sm lg:text-base rounded-md ${
                        isActive
                          ? 'bg-[#2563EA] text-white'
                          : 'dark:bg-transparent dark:text-white text-black hover:bg-gray-100 dark:hover:bg-gray-600'
                      }`
                    }
                  >
                    <FaHandsHelping className="text-base sm:text-lg lg:text-xl flex-shrink-0" />
                    <span className="ml-2 sm:ml-3 truncate">
                      Help And Support
                    </span>
                  </NavLink>

                  <NavLink
                    to="/faq"
                    className={({ isActive }) =>
                      `flex items-center px-2 sm:px-3 lg:px-4 py-2 sm:py-3 transition-colors text-xs sm:text-sm lg:text-base rounded-md ${
                        isActive
                          ? 'bg-[#2563EA] text-white'
                          : 'dark:bg-transparent dark:text-white text-black hover:bg-gray-100 dark:hover:bg-gray-600'
                      }`
                    }
                  >
                    <FaQuestion className="text-base sm:text-lg lg:text-xl flex-shrink-0" />
                    <span className="ml-2 sm:ml-3 truncate">FAQ</span>
                  </NavLink>
                </nav>
              </div>
            )}

            {/* Collapsed Navigation Icons */}
            {!isSidebarOpen && (
              <div className="hidden lg:flex flex-col items-center space-y-4 mt-4">
                <NavLink
                  to="/manageSubscription"
                  className={({ isActive }) =>
                    `p-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#2563EA] text-white'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`
                  }
                  title="Manage Subscription"
                >
                  <ImPower className="text-xl" />
                </NavLink>

                <NavLink
                  to="/users"
                  className={({ isActive }) =>
                    `p-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#2563EA] text-white'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`
                  }
                  title="Users"
                >
                  <FaUserPlus className="text-xl" />
                </NavLink>

                <NavLink
                  to="/helpAndSupport"
                  className={({ isActive }) =>
                    `p-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#2563EA] text-white'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`
                  }
                  title="Help And Support"
                >
                  <FaHandsHelping className="text-xl" />
                </NavLink>

                <NavLink
                  to="/faq"
                  className={({ isActive }) =>
                    `p-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#2563EA] text-white'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`
                  }
                  title="FAQ"
                >
                  <FaQuestion className="text-xl" />
                </NavLink>
              </div>
            )}
          </div>
          {/* Token Count */}

          {isSidebarOpen && (
            <div className="flex-shrink-0 bg-primary text-black dark:bg-gray-700 dark:text-white dark:border-gray-600">
              <div className="p-3 sm:p-4 relative lg:bottom-10 bottom-0">
                <button className="flex flex-col w-full text-xs sm:text-sm lg:text-base transition-colors p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-600">
                  <span className="mb-2">
                    Token usage:{' '}
                    <span className={color.text}>
                      {token?.total_usage || 0}
                    </span>{' '}
                    of{' '}
                    <span className="text-gray-500">
                      {maxTokens.toLocaleString()}
                    </span>
                  </span>

                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${color.bg} transition-all duration-500`}
                      style={{ width: `${usagePercentage}%` }}
                    ></div>
                  </div>

                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {remainingPercentage.toFixed(2)}% remaining
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Logout Section */}
          {isSidebarOpen && (
            <div className="flex-shrink-0 bg-primary text-black dark:bg-gray-700 dark:text-white dark:border-gray-600">
              <div className="p-3 sm:p-4 relative  lg:bottom-10 bottom-0">
                <button
                  onClick={handleLogOut}
                  className="flex items-center justify-between w-full text-red-600 hover:text-red-700 text-xs sm:text-sm lg:text-base transition-colors p-2 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <span>Logout</span>
                  <LuLogOut className="text-base sm:text-lg lg:text-xl" />
                </button>
              </div>
            </div>
          )}

          {/* Collapsed Logout Icon */}
          <div className=" lg:flex flex-shrink-0 justify-center p-4 border-gray-200 dark:border-gray-600 ">
            <button
              onClick={handleLogOut}
              className="p-3 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors relative"
              title="Logout"
            >
              <LuLogOut className="text-xl" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
