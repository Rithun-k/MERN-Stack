
import React, { useState } from "react";
import {
  Wallet,
  Mail,
  ArrowLeft,
  Send,
  CheckCircle,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function ForgotPassword({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/forgot-password/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send OTP.");
      }

      setOtpSent(true);
      setMessage(data.message);
    } catch (err) {
      console.error("Forgot Password OTP Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Please try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/forgot-password/reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password reset failed.");
      }

      setSubmitted(true);
    } catch (err) {
      console.error("Password Reset Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Please try again."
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
          <span className="visual-tag">ACCOUNT SUPPORT</span>
          <h1>
            Get back
            <br />
            <span>on track.</span>
          </h1>
          <p>
            A simple recovery experience to help you get back to
            managing your group expenses.
          </p>
        </div>

        <div className="visual-footer">
          © 2026 SplitSmart. Make every split simple.
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-container">
          <div className="mobile-brand">
            <div className="brand-icon">
              <Wallet size={23} />
            </div>
            <span>SplitSmart</span>
          </div>

          {submitted ? (
            <div className="auth-success">
              <div className="success-icon">
                <CheckCircle size={34} />
              </div>

              <h2>Password reset successful!</h2>

              <p>
                Your SplitSmart password has been updated successfully.
              </p>

              <p className="reset-note">
                You can now sign in using your new password.
              </p>

              <button
                className="auth-submit"
                onClick={() => onNavigate("login")}
              >
                Back to sign in
                <ArrowLeft size={18} />
              </button>
            </div>
          ) : (
            <>
              <button
                className="back-link"
                onClick={() => {
                  if (otpSent) {
                    setOtpSent(false);
                    setOtp("");
                    setError("");
                    setMessage("");
                  } else {
                    onNavigate("login");
                  }
                }}
              >
                <ArrowLeft size={18} />
                {otpSent ? "Change email" : "Back to login"}
              </button>

              <div className="auth-heading">
                <span className="form-eyebrow">PASSWORD RECOVERY</span>

                <h2>
                  {otpSent ? "Reset your password" : "Forgot your password?"}
                </h2>

                <p>
                  {otpSent
                    ? `Enter the verification code sent to ${email}.`
                    : "Enter the email address associated with your account."}
                </p>
              </div>

              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="auth-form">
                  <div className="form-group">
                    <label htmlFor="forgot-email">Email address</label>

                    <div className="auth-input-wrapper">
                      <Mail size={19} />
                      <input
                        id="forgot-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  {error && <div className="auth-error">{error}</div>}

                  <button
                    type="submit"
                    className="auth-submit"
                    disabled={loading}
                  >
                    {loading ? "Sending OTP..." : "Send verification OTP"}
                    {!loading && <Send size={18} />}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="auth-form">
                  <div className="form-group">
                    <label htmlFor="forgot-otp">Verification code</label>

                    <div className="auth-input-wrapper">
                      <Mail size={19} />
                      <input
                        id="forgot-otp"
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

                  <div className="form-group">
                    <label htmlFor="new-password">New password</label>

                    <div className="auth-input-wrapper">
                      <Lock size={19} />
                      <input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="At least 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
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
                    <label htmlFor="confirm-new-password">
                      Confirm new password
                    </label>

                    <div className="auth-input-wrapper">
                      <Lock size={19} />
                      <input
                        id="confirm-new-password"
                        type="password"
                        placeholder="Re-enter new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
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
                    {loading ? "Updating password..." : "Reset password"}
                    {!loading && <CheckCircle size={18} />}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default ForgotPassword;
