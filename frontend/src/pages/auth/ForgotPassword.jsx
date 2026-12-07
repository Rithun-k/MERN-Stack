import React, { useState } from "react";
import { Wallet, Mail, ArrowLeft, Send, CheckCircle } from "lucide-react";

function ForgotPassword({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // UI preview only. Actual email delivery will be connected later.
    setSubmitted(true);
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-brand">
          <div className="brand-icon"><Wallet size={25} /></div>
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
            <div className="brand-icon"><Wallet size={23} /></div>
            <span>SplitSmart</span>
          </div>

          {submitted ? (
            <div className="auth-success">
              <div className="success-icon">
                <CheckCircle size={34} />
              </div>
              <h2>Check your inbox</h2>
              <p>
  Your password reset request for
  <strong> {email}</strong> has been validated successfully.
</p>
              <p className="reset-note">
                Email delivery will be enabled when authentication
                is connected to the backend.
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
                onClick={() => onNavigate("login")}
              >
                <ArrowLeft size={18} />
                Back to login
              </button>

              <div className="auth-heading">
                <span className="form-eyebrow">PASSWORD RECOVERY</span>
                <h2>Forgot your password?</h2>
                <p>
                  Enter the email address associated with your account.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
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

                <button type="submit" className="auth-submit">
                  Send reset instructions
                  <Send size={18} />
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default ForgotPassword;