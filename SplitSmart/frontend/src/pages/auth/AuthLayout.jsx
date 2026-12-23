
import React, { useState } from "react";
import {
  ShieldCheck,
  Users,
  ChartNoAxesCombined,
  Wallet,
  ArrowLeftRight,
  CheckCircle2,
} from "lucide-react";

import Login from "./Login";
import Signup from "./Signup";

function AuthLayout({
  initialMode = "login",
  onLogin,
  onSignup,
  onNavigate,
}) {
  const [mode, setMode] = useState(initialMode);

  // Login and Signup use onNavigate for switching.
  // Handle those switches here so the shared layout stays mounted.
  const handleAuthNavigate = (page) => {
    if (page === "login" || page === "signup") {
      setMode(page);
      return;
    }

    // Forgot password and other pages are handled by App.
    onNavigate?.(page);
  };

  return (
    <main className={`ss-auth-stage ${mode === "signup" ? "signup-mode" : "login-mode"}`}>
      {/* Background decoration */}
      <div className="ss-auth-glow ss-auth-glow-one" />
      <div className="ss-auth-glow ss-auth-glow-two" />

      {/* LOGIN FORM */}
      <div className="ss-auth-form ss-login-form">
        <Login
          onLogin={onLogin}
          onNavigate={handleAuthNavigate}
        />
      </div>

      {/* SIGNUP FORM */}
      <div className="ss-auth-form ss-signup-form">
        <Signup
          onSignup={onSignup}
          onNavigate={handleAuthNavigate}
        />
      </div>

      {/* SLIDING PROMOTIONAL PANEL */}
      <section className="ss-promo-panel">
        <div className="ss-promo-decoration ss-promo-circle-one" />
        <div className="ss-promo-decoration ss-promo-circle-two" />
        <div className="ss-promo-grid" />

        <div className="ss-promo-inner">
          <div className="ss-promo-brand">
            <img src="/rs-logo.png" alt="SplitSmart logo" />
            <span>SplitSmart</span>
          </div>

          {/* LOGIN PROMO CONTENT */}
          <div className={`ss-promo-content ${mode === "login" ? "active" : ""}`}>
            <span className="ss-promo-eyebrow">
              SMARTER EXPENSE MANAGEMENT
            </span>

            <h1>
              Split expenses.
              <br />
              <span>Keep friendships.</span>
            </h1>

            <p>
              Manage group expenses, track who owes what, and settle up
              without the awkward calculations.
            </p>

            <div className="ss-promo-features">
              <div>
                <span className="ss-feature-icon">
                  <Users size={19} />
                </span>
                <span>Easy group management</span>
              </div>

              <div>
                <span className="ss-feature-icon">
                  <ChartNoAxesCombined size={19} />
                </span>
                <span>Clear expense tracking</span>
              </div>

              <div>
                <span className="ss-feature-icon">
                  <ShieldCheck size={19} />
                </span>
                <span>Simple and secure settlements</span>
              </div>
            </div>

            <div className="ss-promo-bottom">
              <span className="ss-promo-line" />
              <span>MAKE EVERY SPLIT SIMPLE</span>
            </div>
          </div>

          {/* SIGNUP PROMO CONTENT */}
          <div className={`ss-promo-content ${mode === "signup" ? "active" : ""}`}>
            <span className="ss-promo-eyebrow">
              YOUR EXPENSE JOURNEY STARTS HERE
            </span>

            <h1>
              Good times.
              <br />
              <span>Fair expenses.</span>
            </h1>

            <p>
              Create your account and bring all your shared expenses
              together in one simple place.
            </p>

            <div className="ss-promo-features">
              <div>
                <span className="ss-feature-icon">
                  <CheckCircle2 size={19} />
                </span>
                <span>Create your personal account</span>
              </div>

              <div>
                <span className="ss-feature-icon">
                  <Wallet size={19} />
                </span>
                <span>Organise shared expenses</span>
              </div>

              <div>
                <span className="ss-feature-icon">
                  <ArrowLeftRight size={19} />
                </span>
                <span>Settle up with confidence</span>
              </div>
            </div>

            <div className="ss-promo-bottom">
              <span className="ss-promo-line" />
              <span>START SPLITTING SMARTER</span>
            </div>
          </div>
        </div>

        <div className="ss-promo-currency ss-currency-one">₹</div>
        <div className="ss-promo-currency ss-currency-two">$</div>
        <div className="ss-promo-currency ss-currency-three">₹</div>
      </section>
    </main>
  );
}

export default AuthLayout;
