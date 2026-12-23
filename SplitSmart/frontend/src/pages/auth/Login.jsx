
import React, { useState } from "react";
import {
  Wallet,
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  Lock,
  ShieldCheck,
  Users,
  ChartNoAxesCombined,
  ArrowLeft,
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function Login({ onLogin, onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed. Please try again.");
      }

      // Save JWT token
      localStorage.setItem("splitSmartToken", data.token);

      // Pass real user details to App.jsx
      onLogin({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        token: data.token,
      });

    } catch (err) {
      console.error("Login Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Please check whether the backend is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-brand">
          <div className="brand-icon">
            <Wallet size={25} />
          </div>
          <span>SplitSmart</span>
        </div>

        <div className="visual-content">
          <span className="visual-tag">
            SMARTER EXPENSE MANAGEMENT
          </span>

          <h1>
            Split expenses.
            <br />
            <span>Keep friendships.</span>
          </h1>

          <p>
            Manage group expenses, track who owes whom, and settle
            payments without the awkward calculations.
          </p>

          <div className="visual-features">
            <div>
              <div className="feature-icon">
                <Users size={20} />
              </div>
              <span>Easy group management</span>
            </div>

            <div>
              <div className="feature-icon">
                <ChartNoAxesCombined size={20} />
              </div>
              <span>Clear expense tracking</span>
            </div>

            <div>
              <div className="feature-icon">
                <ShieldCheck size={20} />
              </div>
              <span>Simple settlements</span>
            </div>
          </div>
        </div>

        <div className="visual-footer">
          © 2026 SplitSmart. Make every split simple.
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-container">
          <button className="back-home-button"
  type="button"
  onClick={() => onNavigate("home")}
  style={{
  display: "flex",
  alignItems: "center",
  gap: "5px",
  background: "transparent",
  border: "none",
  padding: "4px 0",
  marginBottom: "16px",
  color: "#64748b",
  fontSize: "12px",
  fontWeight: 500,
  cursor: "pointer",
}}
>
  <ArrowLeft size={10} />
  Back to Home
</button>
          <div className="mobile-brand">
            <div className="brand-icon">
              <Wallet size={23} />
            </div>
            <span>SplitSmart</span>
          </div>

          <div className="auth-heading">
            <span className="form-eyebrow">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>
              Enter your details to continue managing your expenses.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email">Email address</label>

              <div className="auth-input-wrapper">
                <Mail size={19} />
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <div className="password-label-row">
                <label htmlFor="login-password">Password</label>

                <button
                  type="button"
                  className="text-link"
                  onClick={() => onNavigate("forgot")}
                >
                  Forgot password?
                </button>
              </div>

              <div className="auth-input-wrapper">
                <Lock size={19} />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account?
            <button onClick={() => onNavigate("signup")}>
              Create account
            </button>
          </div>

          <div className="auth-security">
            <ShieldCheck size={16} />
            Your expense dashboard, all in one place.
          </div>
        </div>
      </section>
    </div>
  );
}

export default Login;
