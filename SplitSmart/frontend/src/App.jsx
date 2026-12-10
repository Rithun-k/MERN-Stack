
import React, { useState, useEffect } from "react";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";

import LogoutModal from "./components/LogoutModal";

import "./styles/global.css";
import "./styles/components.css";
import "./styles/dashboard.css";
import "./styles/auth.css";
import "./styles/extra-pages.css";
import "./styles/logout-modal.css";
import "./styles/home.css";

// Production backend URL from Vercel environment variables
const API_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [user, setUser] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Restore login session when the app opens
  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem("splitSmartToken");

      if (!token) {
        setIsCheckingAuth(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          const userData = {
            id: data.user._id,
            name: data.user.name,
            email: data.user.email,
            token: token,
          };

          setUser(userData);
          localStorage.setItem(
            "splitSmartUser",
            JSON.stringify(userData)
          );
          setCurrentPage("dashboard");
        } else if (response.status === 401) {
          localStorage.removeItem("splitSmartToken");
          localStorage.removeItem("splitSmartUser");
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    verifyUser();
  }, []);

  // Login
  const handleLogin = (userData) => {
    localStorage.setItem("splitSmartUser", JSON.stringify(userData));

    if (userData.token) {
      localStorage.setItem("splitSmartToken", userData.token);
    }

    setUser(userData);
    setCurrentPage("dashboard");
  };

  // Signup
  const handleSignup = (userData) => {
    localStorage.setItem("splitSmartUser", JSON.stringify(userData));

    if (userData.token) {
      localStorage.setItem("splitSmartToken", userData.token);
    }

    setUser(userData);
    setCurrentPage("dashboard");
  };

  // Open logout confirmation
  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  // Confirm logout
  const confirmLogout = () => {
    setShowLogoutModal(false);

    localStorage.removeItem("splitSmartToken");
    localStorage.removeItem("splitSmartUser");

    setUser(null);
    setCurrentPage("home");
  };

  // Cancel logout
  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  // Show loading screen while checking the saved token
  if (isCheckingAuth) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F5F7FB",
          color: "#4F46E5",
          fontSize: "18px",
          fontWeight: "600",
        }}
      >
        Checking your account...
      </div>
    );
  }

  // Home Page
  if (currentPage === "home") {
    return <Home onNavigate={setCurrentPage} />;
  }

  // Dashboard
  if (currentPage === "dashboard") {
    return (
      <>
        <Dashboard
          user={user}
          onLogout={handleLogout}
          onUserUpdate={(updatedUser) => {
            setUser(updatedUser);
            localStorage.setItem(
              "splitSmartUser",
              JSON.stringify(updatedUser)
            );
          }}
        />

        <LogoutModal
          isOpen={showLogoutModal}
          onCancel={cancelLogout}
          onConfirm={confirmLogout}
        />
      </>
    );
  }

  // Signup
  if (currentPage === "signup") {
    return (
      <Signup
        onSignup={handleSignup}
        onNavigate={setCurrentPage}
      />
    );
  }

  // Forgot Password
  if (currentPage === "forgot") {
    return <ForgotPassword onNavigate={setCurrentPage} />;
  }

  // Login
  return (
    <Login
      onLogin={handleLogin}
      onNavigate={setCurrentPage}
    />
  );
}

export default App;
