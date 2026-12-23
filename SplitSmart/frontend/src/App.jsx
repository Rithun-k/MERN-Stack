
import React, { useState, useEffect, useRef } from "react";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AuthLayout from "./pages/auth/AuthLayout";
import ForgotPassword from "./pages/auth/ForgotPassword";
import LogoutModal from "./components/LogoutModal";
import LogoIntro from "./components/LogoIntro";

import "./styles/global.css";
import "./styles/components.css";
import "./styles/dashboard.css";
import "./styles/auth.css";
import "./styles/extra-pages.css";
import "./styles/logout-modal.css";
import "./styles/home.css";

import "./styles/logo-intro.css";

const API_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [user, setUser] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Home-to-auth transition
  const [transitionType, setTransitionType] = useState(null);
  const transitionTimer = useRef(null);
  const [showLogoIntro, setShowLogoIntro] = useState(false);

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
            token,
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

    return () => {
      if (transitionTimer.current) {
        clearTimeout(transitionTimer.current);
      }
    };
  }, []);
  useEffect(() => {
  if (isCheckingAuth || currentPage !== "home") return;

  const alreadyPlayed = sessionStorage.getItem(
    "splitSmartIntroPlayed"
  );

  if (!alreadyPlayed) {
    sessionStorage.setItem("splitSmartIntroPlayed", "true");
    setShowLogoIntro(true);
  }
}, [isCheckingAuth, currentPage]);

  // Navigate from Home to Login or Signup with separate animations
  const handleNavigate = (page) => {
    if (
      currentPage === "home" &&
      !transitionType &&
      (page === "login" || page === "signup")
    ) {
      setTransitionType(
        page === "login" ? "money" : "wallet"
      );

      const duration = page === "login" ? 1200 : 1500;

      transitionTimer.current = setTimeout(() => {
        setCurrentPage(page);
        setTransitionType(null);
        transitionTimer.current = null;
      }, duration);

      return;
    }

    setCurrentPage(page);
  };

  const handleLogin = (userData) => {
    localStorage.setItem(
      "splitSmartUser",
      JSON.stringify(userData)
    );

    if (userData.token) {
      localStorage.setItem("splitSmartToken", userData.token);
    }

    setUser(userData);
    setCurrentPage("dashboard");
  };

  const handleSignup = (userData) => {
    localStorage.setItem(
      "splitSmartUser",
      JSON.stringify(userData)
    );

    if (userData.token) {
      localStorage.setItem("splitSmartToken", userData.token);
    }

    setUser(userData);
    setCurrentPage("dashboard");
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);

    localStorage.removeItem("splitSmartToken");
    localStorage.removeItem("splitSmartUser");

    setUser(null);
    setCurrentPage("home");
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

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

  return (
    <>
     
      {currentPage === "home" && (
  <Home onNavigate={handleNavigate} />
)}

{currentPage === "home" && showLogoIntro && (
  <LogoIntro
    onComplete={() => setShowLogoIntro(false)}
  />
)}

      {currentPage === "dashboard" && (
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
      )}

      {(currentPage === "login" || currentPage === "signup") && (
        <AuthLayout
         key={currentPage}
          initialMode={currentPage}
          onLogin={handleLogin}
          onSignup={handleSignup}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === "forgot" && (
        <ForgotPassword onNavigate={handleNavigate} />
      )}

      {/* HOME → LOGIN: RUPEE NOTE ANIMATION */}
      {transitionType === "money" && (
        <div className="money-transition-overlay">
          <div className="transition-money-note">
            <div className="note-paper">
              <div className="note-border">
                <div className="note-top">
                  <span>₹</span>
                  <span>RESERVE BANK OF INDIA</span>
                </div>

                <div className="note-center">₹</div>

                <div className="note-bottom">
                  <span> SPLITSMART </span>
                  <span>₹</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HOME → SIGNUP: WALLET OPENING ANIMATION */}
      {transitionType === "wallet" && (
        <div className="wallet-transition-overlay">
          <div className="welcome-wallet">
            <div className="welcome-wallet-body">
              <div className="welcome-wallet-logo">₹</div>
              <div className="welcome-wallet-line" />
              <div className="welcome-wallet-line short" />
              <div className="welcome-wallet-pocket" />
            </div>

            <div className="welcome-wallet-card">₹</div>

            <div className="welcome-wallet-flap">
              SPLITSMART
            </div>

            <div className="wallet-welcome-text">
              YOUR JOURNEY STARTS HERE
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
