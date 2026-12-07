
import React, { useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

function Notification({ notification, onClose }) {
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(onClose, 1300);
    return () => clearTimeout(timer);
  }, [notification, onClose]);

  if (!notification) return null;

  const config = {
    success: {
      icon: CheckCircle,
      title: "Success",
      className: "notification-success"
    },
    error: {
      icon: XCircle,
      title: "Something went wrong",
      className: "notification-error"
    },
    warning: {
      icon: AlertTriangle,
      title: "Warning",
      className: "notification-warning"
    },
    info: {
      icon: Info,
      title: "Information",
      className: "notification-info"
    }
  };

  const current = config[notification.type] || config.info;
  const Icon = current.icon;

  return (
    <div className="notification-overlay">
      <div className={`notification-popup ${current.className}`}>
        <button className="notification-close" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="notification-icon">
          <Icon size={30} />
        </div>

        <h3>{notification.title || current.title}</h3>
        <p>{notification.message}</p>

        <div className="notification-progress">
          <span />
        </div>
      </div>
    </div>
  );
}

export default Notification;
