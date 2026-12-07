
import React, { useState, useEffect } from "react";
import {
  User,
  Palette,
  ShieldCheck,
  LogOut,
  Save,
  Check,
  Pencil,
  X
} from "lucide-react";

function Settings({ user, onLogout, onUserUpdate }) {
  const [notifications, setNotifications] = useState(true);
  const [compactView, setCompactView] = useState(false);
  const [currency, setCurrency] = useState("INR");
  const [saved, setSaved] = useState(false);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [error, setError] = useState("");

  const userName = user?.name || "Member";
  const userEmail = user?.email || "member@splitsmart.com";

  useEffect(() => {
    setName(user?.name || "");
  }, [user?.name]);

  const handleProfileSave = () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }

    onUserUpdate?.({
      ...user,
      name: trimmedName
    });

    setName(trimmedName);
    setEditing(false);
    setError("");
  };

  const handleCancel = () => {
    setName(userName);
    setError("");
    setEditing(false);
  };

  const handleSavePreferences = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="extra-page">
      <div className="extra-page-heading">
        <div>
          <span className="page-eyebrow">ACCOUNT PREFERENCES</span>
          <h1>Settings</h1>
          <p>Manage your profile and application preferences.</p>
        </div>
      </div>

      {/* PROFILE INFORMATION */}
      <section className="extra-panel settings-profile-panel">
        <div className="extra-panel-heading">
          <div>
            <h2>Profile Information</h2>
            <p>Manage your personal account details.</p>
          </div>
          <User size={21} />
        </div>

        <div className="settings-profile">
          <div className="settings-avatar">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="settings-profile-details">
            <strong>{userName}</strong>
            <span>{userEmail}</span>
            <small>SplitSmart Member</small>
          </div>
        </div>

        {editing && (
          <div className="profile-edit-form">
            <label htmlFor="profile-name">Full Name</label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="Enter your name"
            />

            {error && <p className="profile-error">{error}</p>}

            <label>Email Address</label>
            <input
              type="email"
              value={userEmail}
              readOnly
              disabled
            />

            <small className="profile-hint">
              Email cannot be changed from this page.
            </small>
          </div>
        )}

        <div className="profile-action-buttons">
          {editing ? (
            <>
              <button
                className="profile-cancel-btn"
                onClick={handleCancel}
              >
                <X size={17} />
                Cancel
              </button>

              <button
                className="settings-save-btn"
                onClick={handleProfileSave}
              >
                <Save size={17} />
                Save Changes
              </button>
            </>
          ) : (
            <button
              className="settings-save-btn"
              onClick={() => setEditing(true)}
            >
              <Pencil size={17} />
              Edit Profile
            </button>
          )}
        </div>
      </section>

      {/* APPLICATION PREFERENCES */}
      <section className="extra-panel settings-section">
        <div className="extra-panel-heading">
          <div>
            <h2>Application Preferences</h2>
            <p>Adjust how SplitSmart behaves.</p>
          </div>
          <Palette size={21} />
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Expense notifications</strong>
            <span>Show notification updates in the application.</span>
          </div>

          <button
            className={`settings-toggle ${notifications ? "enabled" : ""}`}
            onClick={() => setNotifications(!notifications)}
            aria-label="Toggle expense notifications"
          >
            <span />
          </button>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Compact view</strong>
            <span>Use a more compact interface layout.</span>
          </div>

          <button
            className={`settings-toggle ${compactView ? "enabled" : ""}`}
            onClick={() => setCompactView(!compactView)}
            aria-label="Toggle compact view"
          >
            <span />
          </button>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Currency</strong>
            <span>Choose the currency displayed for expenses.</span>
          </div>

          <select
            className="settings-select"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>

        <button
          className="settings-save-btn"
          onClick={handleSavePreferences}
        >
          {saved ? <Check size={18} /> : <Save size={18} />}
          {saved ? "Preferences applied" : "Apply preferences"}
        </button>
      </section>

      {/* ACCOUNT SECURITY */}
      <section className="extra-panel settings-security-panel">
        <div className="extra-panel-heading">
          <div>
            <h2>Account & Security</h2>
            <p>Manage your current session.</p>
          </div>
          <ShieldCheck size={21} />
        </div>

        <div className="settings-logout-row">
          <div>
            <strong>Sign out</strong>
            <span>Return to the SplitSmart home page.</span>
          </div>

          <button
            className="settings-logout-btn"
            onClick={onLogout}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </section>
    </div>
  );
}

export default Settings;
