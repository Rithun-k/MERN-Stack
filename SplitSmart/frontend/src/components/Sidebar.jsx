
import React from "react";
import {
  LayoutDashboard,
  Users,
  Receipt,
  ArrowLeftRight,
  ChartNoAxesColumnIncreasing,
  History,
  Settings,
  LogOut,
  X
} from "lucide-react";

function Sidebar({
  activePage,
  setActivePage,
  isOpen,
  onClose,
  onLogout
}) {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Groups", icon: Users },
    { name: "Expenses", icon: Receipt },
    { name: "Settlements", icon: ArrowLeftRight },
    { name: "Reports", icon: ChartNoAxesColumnIncreasing },
    { name: "Audit History", icon: History }
  ];

  const handleNavigation = (page) => {
    setActivePage(page);
    onClose?.();
  };

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose}></div>
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-mobile-header">
          <h3>Menu</h3>
          <button onClick={onClose} aria-label="Close sidebar">
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">MAIN MENU</p>

          <nav className="sidebar-nav">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  className={`sidebar-link ${
                    activePage === item.name ? "active" : ""
                  }`}
                  onClick={() => handleNavigation(item.name)}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <button
            className={`sidebar-link ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => handleNavigation("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button
            className="sidebar-link logout-link"
            onClick={() => {
              onClose?.();
              onLogout?.();
            }}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
