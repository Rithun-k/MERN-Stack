import React from "react";
import { LogOut, X, ShieldCheck } from "lucide-react";

function LogoutModal({ isOpen, onCancel, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div className="logout-modal-overlay" onClick={onCancel}>
      <div
        className="logout-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="logout-modal-close"
          onClick={onCancel}
          aria-label="Close"
        >
          <X size={19} />
        </button>

        <div className="logout-modal-icon">
          <LogOut size={27} />
        </div>

        <h2>Confirm Logout</h2>

        <p>
          Are you sure you want to log out of SplitSmart?
          You'll need to sign in again to access your dashboard.
        </p>

        <div className="logout-modal-info">
          <ShieldCheck size={17} />
          Your saved expense data will remain unchanged.
        </div>

        <div className="logout-modal-actions">
          <button
            className="logout-cancel-btn"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            className="logout-confirm-btn"
            onClick={onConfirm}
          >
            <LogOut size={16} />
            Yes, Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogoutModal;