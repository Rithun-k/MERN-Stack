
import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Bell,
  Menu,
  Wallet,
  User,
  Settings,
  LogOut,
  ChevronDown,
  X,
  Receipt,
  Users
} from "lucide-react";

function Navbar({
  onMenuClick,
  user,
  onNavigate,
  onLogout,
  expenses = [],
  groups = []
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [readNotifications, setReadNotifications] = useState([]);

  const searchRef = useRef(null);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const userName = user?.name || "Member";
  const userEmail = user?.email || "No email available";

  // Notification data
  const notifications = [
    ...(expenses.length > 0
      ? [{
          id: "expense",
          icon: Receipt,
          title: "Expense activity",
          description: `${expenses.length} expense(s) recorded in your groups.`
        }]
      : []),

    ...(groups.length > 0
      ? [{
          id: "groups",
          icon: Users,
          title: "Group overview",
          description: `You currently have ${groups.length} group(s).`
        }]
      : [])
  ];

  // Unread notifications
  const unreadNotifications = notifications.filter(
    (item) => !readNotifications.includes(item.id)
  );

  // Mark notification as read
  const handleReadNotification = (id) => {
    setReadNotifications((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  };

  // Search pages
  const searchResults = [
    { name: "Dashboard", keywords: "home overview", page: "Dashboard" },
    { name: "My Groups", keywords: "groups members", page: "My Groups" },
    { name: "Expenses", keywords: "payments spending bills", page: "Expenses" },
    { name: "Settlements", keywords: "settle balance owed", page: "Settlements" },
    { name: "Reports", keywords: "charts analytics summary", page: "Reports" },
    { name: "Settings", keywords: "profile preferences", page: "Settings" }
  ].filter((item) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      item.name.toLowerCase().includes(search) ||
      item.keywords.includes(search)
    );
  });

  // Close all dropdowns
  const closePanels = () => {
    setSearchOpen(false);
    setNotificationOpen(false);
    setProfileOpen(false);
  };

  // Navigate to another page
  const navigate = (page) => {
    closePanels();
    setSearchTerm("");
    onNavigate?.(page);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setSearchOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, []);

  return (
    <header className="navbar">

      {/* LEFT SIDE */}
      <div className="navbar-left">
        <button
          className="menu-btn"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="brand">
          <div className="brand-icon">
            <Wallet size={22} color="white" />
          </div>

          <div>
            <h2>SplitSmart</h2>
            <span>GROUP EXPENSES</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="navbar-right">

        {/* SEARCH */}
        <div className="nav-dropdown-wrapper" ref={searchRef}>
          <button
            className={`nav-icon ${searchOpen ? "nav-active" : ""}`}
            aria-label="Search"
            onClick={() => {
              setSearchOpen(!searchOpen);
              setNotificationOpen(false);
              setProfileOpen(false);
            }}
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>

          {searchOpen && (
            <div className="nav-popover search-popover">
              <div className="popover-heading">
                <strong>Search SplitSmart</strong>
              </div>

              <input
                autoFocus
                className="nav-search-input"
                placeholder="Search pages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <div className="search-results">
                {searchResults.length > 0 ? (
                  searchResults.map((result) => (
                    <button
                      key={result.page}
                      onClick={() => navigate(result.page)}
                    >
                      <Search size={15} />
                      <span>{result.name}</span>
                    </button>
                  ))
                ) : (
                  <p className="popover-empty">
                    No matching pages found.
                  </p>
                )}
              </div>

              {searchTerm.trim() && (
                <div className="search-expense-results">
                  <strong>Matching expenses</strong>

                  {expenses
                    .filter((expense) =>
                      String(
                        expense.title || expense.description || ""
                      )
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase())
                    )
                    .slice(0, 4)
                    .map((expense) => (
                      <button
                        key={expense.id}
                        onClick={() => navigate("Expenses")}
                      >
                        <Receipt size={15} />
                        {expense.title ||
                          expense.description ||
                          "Expense"}
                      </button>
                    ))}
                </div>
              )}

{searchTerm.trim() && (
  <div className="search-expense-results">
    <strong>Matching groups</strong>

    {groups
      .filter((group) =>
        group.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .slice(0, 4)
      .map((group) => (
        <button
          key={group.id}
          onClick={() => navigate("My Groups")}
        >
          <Users size={15} />
          {group.name}
        </button>
      ))}

    {groups.filter((group) =>
      group.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).length === 0 && (
      <p className="popover-empty">No matching groups found.</p>
    )}
  </div>
)}

            </div>
          )}
        </div>

        {/* NOTIFICATIONS */}
        <div
          className="nav-dropdown-wrapper"
          ref={notificationRef}
        >
          <button
            className={`nav-icon ${
              notificationOpen ? "nav-active" : ""
            }`}
            aria-label="Notifications"
            onClick={() => {
              setNotificationOpen(!notificationOpen);
              setSearchOpen(false);
              setProfileOpen(false);
            }}
          >
            <Bell size={20} />

            {unreadNotifications.length > 0 && (
              <span className="notification-dot"></span>
            )}
          </button>

          {notificationOpen && (
            <div className="nav-popover notification-popover">
              <div className="popover-heading">
                <strong>Notifications</strong>
                <span>
                  {unreadNotifications.length} unread
                </span>
              </div>

              {unreadNotifications.length > 0 ? (
                unreadNotifications.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      className="notification-item"
                      key={item.id}
                      onClick={() =>
                        handleReadNotification(item.id)
                      }
                    >
                      <div className="notification-item-icon">
                        <Icon size={17} />
                      </div>

                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.description}</p>
                        <small>Click to mark as read</small>
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="popover-empty">
                  No new notifications. You're all caught up!
                </p>
              )}
            </div>
          )}
        </div>

        {/* PROFILE */}
        <div className="nav-dropdown-wrapper" ref={profileRef}>
          <button
            className="profile profile-button"
            onClick={() => {
              setProfileOpen(!profileOpen);
              setSearchOpen(false);
              setNotificationOpen(false);
            }}
          >
            <div className="profile-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <strong>{userName}</strong>
              <span>Member</span>
            </div>

            <ChevronDown
              size={15}
              className="profile-chevron"
            />
          </button>

          {profileOpen && (
            <div className="nav-popover profile-popover">
              <div className="profile-popover-header">
                <div className="profile-avatar">
                  {userName.charAt(0).toUpperCase()}
                </div>

                <div>
                  <strong>{userName}</strong>
                  <span>{userEmail}</span>
                </div>
              </div>

              <button onClick={() => navigate("Settings")}>
                <User size={17} />
                My Profile
              </button>

              <button onClick={() => navigate("Settings")}>
                <Settings size={17} />
                Settings
              </button>

              <button
                className="profile-logout"
                onClick={() => {
                  closePanels();
                  onLogout?.();
                }}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default Navbar;
