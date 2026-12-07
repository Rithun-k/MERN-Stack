
import React, { useEffect, useState } from "react";
import { Activity, RefreshCw, CheckCircle } from "lucide-react";

function SystemBanner() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastChecked, setLastChecked] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const refreshStatus = () => {
    setLastChecked(new Date());
  };

  return (
    <div className="system-banner">

      <div className="system-banner-left">

        <div className="system-icon">
          <Activity size={20} />
        </div>

        <div className="system-info">
          <div className="system-title">
            <span className="status-dot"></span>
            <strong>System Online</strong>
          </div>

          <p>All systems are running smoothly.</p>

          <span className="system-subtitle">
            Smart Split-Bill services are available.
          </span>
        </div>

      </div>

      <div className="system-banner-right">

        <div className="system-time">
          <span>Current Time</span>
          <strong>{currentTime.toLocaleTimeString()}</strong>
          <small>
            {currentTime.toLocaleDateString()}
          </small>
        </div>

        <button
          className="refresh-status-btn"
          onClick={refreshStatus}
          title="Refresh status"
        >
          <RefreshCw size={17} />
          <span>Refresh</span>
        </button>

      </div>

      <div className="last-checked">
        <CheckCircle size={14} />
        Last checked: {lastChecked.toLocaleTimeString()}
      </div>

    </div>
  );
}

export default SystemBanner;
