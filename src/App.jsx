

import { useState } from "react"
import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router-dom"
import { ChatProvider } from "./context/ChatContext"
import { Sidebar } from "./components/Sidebar"
import { ChatArea } from "./components/ChatArea"
import { Toaster } from "react-hot-toast"
import ModalForForgotPassword from "./components/Modals/ForgetPasswordModal"
import ModalForVerificationCode from "./components/Modals/VerificationCodeModal"
import ModalForResetPassword from "./components/Modals/ModalForResetPassword"
import Congratulations from "./components/Modals/Congratulation"
import ModalTermsAndCondition from "./components/Modals/TermsAndCondtionModal"
import ProfileModal from "./components/Modals/ModalForProfileEdit"
import ModalForPrivacyAndPolicy from "./components/Modals/PrivacyAndPolicyModal"
import { ModalForHelpAndSupport } from "./components/Modals/HelpAndSupport"
import { ModalForSettings } from "./components/Modals/SettingModal"
import { ModalForFAQ } from "./components/Modals/FaqModal"
import { UpgradeModal } from "./components/UpgradeModal"
import { PrivateRoute } from "./components/PrivateRoute"
import { AuthProvider } from "./context/AuthContext"
import ModalForSignUp from "./components/Modals/SingUpModal"
import ModalForLogin from "./components/Modals/LoginModal"
import VerifyForgetPasswordOtp from "./components/Modals/VerifyForgetPasswordOtp"
import Home from "./pages/Home/Home"
import { PublicRoute } from "./components/PublicRoute"
import NotFoundPage from "./pages/NotFoundPage"
import { SidebarRight } from "./components/SidebarRight"
import { Header } from "./components/Header"
import Users from "./pages/Users"
import LoginInfo from "./pages/LoginInfo"
import { CustomPlanModal } from "./components/Modals/CustomPlan"
import { PricingModal } from "./components/Modals/PricingModal"
import { SubscriptionManagement } from "./components/Modals/ManageSuscription"
import { GlobalModals } from "./components/Modals/GlobalModal"

function MainContent() {
  const location = useLocation()
  const [isSidebarLeftOpen, setIsSidebarLeftOpen] = useState(false)
  const [isSidebarRightOpen, setIsSidebarRightOpen] = useState(false)

  // List of routes where Header and Sidebar should be displayed
  const routesWithHeaderAndSidebar = [
    "/",
    "/chat/:id",
    "/create-class/:id",
    "/custom-plan",
    "/chat-editor/:id",
    "/congratulations",
    "/users",
    "/editProfile",
    "/helpAndSupport",
    "/settings",
    "/terms",
    "/faq",
    "/saved-chats",
    "/upgrade",
    "/manageSubscription",
    "/TermsAndConditions",
    "/aboutMe",
    "/login-info",
    "/privacy",
    "/privacyAndPolicy",
  ]

  // List of routes where Right Sidebar should be displayed
  const routesWithRightSidebar = ["/", "/chat/:id"]

  // Check if the current route is one of the routes where we need Right Sidebar
  const showRightSidebar = routesWithRightSidebar.some((route) => {
    const match = new RegExp("^" + route.replace(":id", "[^/]+") + "$")
    return match.test(location.pathname)
  })

  // Check if the current route is one of the routes where we need Header and Sidebar
  const showHeaderAndSidebar = routesWithHeaderAndSidebar.some((route) => {
    const match = new RegExp("^" + route.replace(":id", "[^/]+") + "$")
    return match.test(location.pathname)
  })

  // Handle left sidebar toggle
  const handleLeftSidebarToggle = () => {
    if (isSidebarRightOpen) {
      setIsSidebarRightOpen(false)
    }
    setIsSidebarLeftOpen(!isSidebarLeftOpen)
  }

  // Handle right sidebar toggle
  const handleRightSidebarToggle = () => {
    if (isSidebarLeftOpen) {
      setIsSidebarLeftOpen(false)
    }
    setIsSidebarRightOpen(!isSidebarRightOpen)
  }

  // Close both sidebars
  const closeBothSidebars = () => {
    setIsSidebarLeftOpen(false)
    setIsSidebarRightOpen(false)
  }

  return (
    <div className="flex font-montserrat overflow-hidden">
      {/* Left Sidebar */}
      {showHeaderAndSidebar && (
        <div className="flex-shrink-0">
          <Sidebar
            isSidebarOpen={isSidebarLeftOpen}
            setIsSidebarOpen={handleLeftSidebarToggle}
            closeBothSidebars={closeBothSidebars}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 dark:text-white min-w-0">
        {/* Header */}
        {showHeaderAndSidebar && (
          <div className="flex-shrink-0">
            <Header
              setIsSidebarOpen={handleLeftSidebarToggle}
              isSidebarLeftOpen={isSidebarLeftOpen}
              isSidebarRightOpen={isSidebarRightOpen}
            />
          </div>
        )}

        {/* Routes */}
        <div className="flex-1 overflow-hidden">
          <Routes>
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <ChatArea
                    showHeaderAndSidebar={showHeaderAndSidebar}
                    isSidebarLeftOpen={isSidebarLeftOpen}
                    isSidebarRightOpen={isSidebarRightOpen}
                    setIsSidebarLeftOpen={handleLeftSidebarToggle}
                    setIsSidebarRightOpen={handleRightSidebarToggle}
                  />
                </PrivateRoute>
              }
            />
            <Route path="/home" element={<Home />} />
            <Route
              path="/chat/:id"
              element={
                <PrivateRoute>
                  <ChatArea
                    isSidebarLeftOpen={isSidebarLeftOpen}
                    isSidebarRightOpen={isSidebarRightOpen}
                    setIsSidebarLeftOpen={handleLeftSidebarToggle}
                    setIsSidebarRightOpen={handleRightSidebarToggle}
                  />
                </PrivateRoute>
              }
            />
            <Route
              path="/users"
              element={
                <PrivateRoute>
                  <Users />
                </PrivateRoute>
              }
            />

            <Route
              path="/editProfile"
              element={
                <PrivateRoute>
                  <ProfileModal />
                </PrivateRoute>
              }
            />
            <Route
              path="/signUp"
              element={
                <PublicRoute>
                  <ModalForSignUp />
                </PublicRoute>
              }
            />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <ModalForLogin />
                </PublicRoute>
              }
            />

            <Route
              path="/forgetPassword"
              element={
                <PublicRoute>
                  <ModalForForgotPassword />
                </PublicRoute>
              }
            />
            <Route
              path="/verificationCode"
              element={
                <PublicRoute>
                  <ModalForVerificationCode />
                </PublicRoute>
              }
            />

            <Route
              path="/verifyForgetPasswordOtp"
              element={
                <PublicRoute>
                  <VerifyForgetPasswordOtp />
                </PublicRoute>
              }
            />

            <Route
              path="/resetPass"
              element={
                <PublicRoute>
                  <ModalForResetPassword />
                </PublicRoute>
              }
            />
            <Route
              path="/congratulations"
              element={<Congratulations />}
            />
            <Route path="/helpAndSupport" element={<ModalForHelpAndSupport />} />
            <Route path="/settings" element={<ModalForSettings />} />
            <Route path="/faq" element={<ModalForFAQ />} />
            <Route
              path="/upgrade"
              element={
                <PrivateRoute>
                  <UpgradeModal />
                </PrivateRoute>
              }
            />
            <Route
              path="/manageSubscription"
              element={
                <PrivateRoute>
                  <SubscriptionManagement />
                </PrivateRoute>
              }
            />

            <Route
              path="/login-info"
              element={
                <PrivateRoute>
                  <LoginInfo />
                </PrivateRoute>
              }
            />

            <Route path="/TermsAndConditions" element={<ModalTermsAndCondition />} />
            <Route path="/terms" element={<ModalTermsAndCondition />} />

            <Route path="/privacy" element={<ModalForPrivacyAndPolicy />} />
            <Route
              path="/pricing"
              element={
                <PublicRoute>
                  <PricingModal />
                </PublicRoute>
              }
            />
            <Route path="/custom-plan" element={<CustomPlanModal />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </div>

      {/* Right Sidebar */}
      {showRightSidebar && (
        <div className="flex-shrink-0">
          <SidebarRight
            isSidebarOpen={isSidebarRightOpen}
            setIsSidebarOpen={handleRightSidebarToggle}
            closeBothSidebars={closeBothSidebars}
          />
        </div>
      )}
    </div>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ChatProvider>
          <div className=" font-montserrat overflow-hidden">
            <GlobalModals />
            <MainContent />
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                fontSize: "14px",
              },
            }}
          />
        </ChatProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
