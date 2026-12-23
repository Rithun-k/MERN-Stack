
import React, { useState } from "react";
import {
  Wallet,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  X,
  FileText,
  ShieldCheck,
  CheckCircle,ArrowLeft,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function Signup({ onSignup, onNavigate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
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

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agree) {
      setError("Please accept the terms and conditions to continue.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/signup/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send verification OTP.");
      }

      setOtpSent(true);
      setMessage("Verification OTP sent to your email address.");
    } catch (err) {
      console.error("Signup OTP Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Please try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/signup/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      localStorage.setItem("splitSmartToken", data.token);

      onSignup({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        token: data.token,
      });
    } catch (err) {
      console.error("OTP Verification Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Please try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const acceptTerms = () => {
    setAgree(true);
    setShowTerms(false);
    setError("");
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
          <span className="visual-tag">START SPLITTING SMARTER</span>

          <h1>
            Good times.
            <br />
            <span>Fair expenses.</span>
          </h1>

          <p>
            Bring your friends together and make shared spending
            simple, organised and transparent.
          </p>

          <div className="visual-features">
            <div>
              <div className="feature-icon">
                <User size={20} />
              </div>
              <span>Create your personal account</span>
            </div>

            <div>
              <div className="feature-icon">
                <Wallet size={20} />
              </div>
              <span>Organise shared expenses</span>
            </div>

            <div>
              <div className="feature-icon">
                <ArrowRight size={20} />
              </div>
              <span>Settle up with confidence</span>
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
  marginBottom: "4px",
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

          {!otpSent ? (
            <>
              <div className="auth-heading">
                <span className="form-eyebrow">GET STARTED</span>
                <h2>Create your account</h2>
                <p>Join SplitSmart and make group expenses easier.</p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label htmlFor="signup-name">Full name</label>

                  <div className="auth-input-wrapper">
                    <User size={19} />
                    <input
                      id="signup-name"
                      type="text"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="signup-email">Email address</label>

                  <div className="auth-input-wrapper">
                    <Mail size={19} />
                    <input
                      id="signup-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="signup-password">Password</label>

                  <div className="auth-input-wrapper">
                    <Lock size={19} />

                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="signup-confirm">Confirm password</label>

                  <div className="auth-input-wrapper">
                    <Lock size={19} />

                    <input
                      id="signup-confirm"
                      type="password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div className="terms-row">
                  <input
                    id="terms-agree"
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />

                  <label htmlFor="terms-agree">
                    I agree to the{" "}
                    <button
                      type="button"
                      className="terms-link"
                      onClick={() => setShowTerms(true)}
                    >
                      Terms & Conditions
                    </button>
                  </label>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading}
                >
                  {loading ? "Sending OTP..." : "Create account"}
                  {!loading && <ArrowRight size={19} />}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="auth-heading">
                <span className="form-eyebrow">EMAIL VERIFICATION</span>
                <h2>Verify your email</h2>
                <p>
                  We sent a 6-digit verification code to
                  <strong> {email}</strong>.
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="auth-form">
                <div className="form-group">
                  <label htmlFor="signup-otp">Verification code</label>

                  <div className="auth-input-wrapper">
                    <Mail size={19} />
                    <input
                      id="signup-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                    />
                  </div>
                </div>

                {message && (
                  <div style={{ color: "#16a34a", marginBottom: "12px" }}>
                    {message}
                  </div>
                )}

                {error && <div className="auth-error">{error}</div>}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading}
                >
                  {loading ? "Verifying..." : "Verify and create account"}
                  {!loading && <CheckCircle size={19} />}
                </button>

                <button
                  type="button"
                  className="back-link"
                  style={{ marginTop: "15px" }}
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setError("");
                    setMessage("");
                  }}
                >
                  <ArrowRight size={18} />
                  Change email or details
                </button>
              </form>
            </>
          )}

          <div className="auth-switch">
            Already have an account?
            <button onClick={() => onNavigate("login")}>
              Sign in
            </button>
          </div>
        </div>
      </section>

      {showTerms && (
        <div
          className="terms-overlay"
          onClick={() => setShowTerms(false)}
        >
          <div
            className="terms-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="terms-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="terms-header">
              <div className="terms-heading-icon">
                <FileText size={23} />
              </div>

              <div>
                <h2 id="terms-title">Terms & Conditions</h2>
                <p>SplitSmart User Agreement</p>
              </div>

              <button
                type="button"
                className="terms-close"
                onClick={() => setShowTerms(false)}
                aria-label="Close terms"
              >
                <X size={21} />
              </button>
            </div>

            <div className="terms-content">
              <div className="terms-intro">
                <ShieldCheck size={22} />
                <p>
                  Welcome to SplitSmart! Please read these terms
                  before creating your account.
                </p>
              </div>

              <section>
                <h3>1. Account Responsibility</h3>
                <p>
                  You are responsible for providing accurate
                  information and keeping your account credentials
                  secure. Do not share your password with others.
                </p>
              </section>

              <section>
                <h3>2. Expense Accuracy</h3>
                <p>
                  Users should enter correct expense amounts,
                  descriptions, participants and payment details.
                  Please verify information before saving it.
                </p>
              </section>

              <section>
                <h3>3. Group Expenses</h3>
                <p>
                  Group members should review shared expenses and
                  communicate with one another about any differences
                  or corrections.
                </p>
              </section>

              <section>
                <h3>4. Settlements</h3>
                <p>
                  SplitSmart helps calculate balances and suggested
                  settlements. Users are responsible for verifying
                  and completing payments separately.
                </p>
              </section>

              <section>
                <h3>5. Privacy</h3>
                <p>
                  Account and expense information should be handled
                  responsibly. Do not access or share another
                  person's private account information without
                  permission.
                </p>
              </section>

              <section>
                <h3>6. Acceptable Use</h3>
                <p>
                  Do not misuse the application, enter misleading
                  information intentionally, or attempt to access
                  data that does not belong to you.
                </p>
              </section>

              <section>
                <h3>7. Agreement</h3>
                <p>
                  By accepting these terms, you confirm that you
                  have read and understood these basic SplitSmart
                  usage conditions.
                </p>
              </section>

              <p className="terms-note">
                These are initial project terms for the SplitSmart
                application. They should be reviewed and updated
                before a public production launch.
              </p>
            </div>

            <div className="terms-footer">
              <button
                type="button"
                className="terms-cancel-btn"
                onClick={() => setShowTerms(false)}
              >
                Close
              </button>

              <button
                type="button"
                className="terms-accept-btn"
                onClick={acceptTerms}
              >
                <CheckCircle size={17} />
                Accept Terms
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Signup;
