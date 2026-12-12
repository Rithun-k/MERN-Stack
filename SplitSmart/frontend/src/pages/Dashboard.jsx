
import React, { useState, useEffect } from "react";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Users,
  Plus
} from "lucide-react";

import GroupDetails from "./GroupDetails";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import SystemBanner from "../components/SystemBanner";
import ExpenseCard from "../components/ExpenseCard";
import GroupCard from "../components/GroupCard";
import Notification from "../components/Notification";
import ChatAssistant from "../components/ChatAssistant";

import Groups from "./Groups";
import Expenses from "./Expenses";
import Settlements from "./Settlements";
import Reports from "./Reports";
import Settings from "./Settings";
import AuditHistory from "./AuditHistory";

// Backend API URL
const API_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function calculateMyBalance(expenses, myName) {
  let youOwe = 0;
  let youAreOwed = 0;

  expenses.forEach((expense) => {
    const amount = Number(expense.amount) || 0;
    const myShare = Number(expense.shares?.[myName]) || 0;

    if (expense.paidBy === myName) {
      youAreOwed += Math.max(amount - myShare, 0);
    } else {
      youOwe += myShare;
    }
  });

  return {
    youOwe,
    youAreOwed,
    netBalance: youAreOwed - youOwe
  };
}

function formatMoney(amount) {
  return `₹${Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function formatGroup(group) {
  return {
    id: group._id,
    name: group.name,
    description: group.description || "",
    members: group.members?.length || 0,
    memberNames: group.members || [],
    totalExpenses: 0
  };
}

function formatExpense(expense) {
  return {
    id: expense.id || expense._id,
    title: expense.title,
    amount: Number(expense.amount) || 0,
    category: expense.category || "Food",
    groupId: expense.groupId || expense.group,
    groupName: expense.groupName || "",
    paidBy: expense.paidBy,
    participants: expense.participants || [],
    splitType: expense.splitType || "equal",
    shares: expense.shares || {},
    date: expense.date
  };
}

function formatSettlement(settlement) {
  return {
    id: settlement.id || settlement._id,
    groupId: settlement.groupId || settlement.group,
    groupName: settlement.groupName || "Group",
    from: settlement.from,
    to: settlement.to,
    amount: Number(settlement.amount) || 0,
    date: settlement.date
  };
}

function Dashboard({ user, onLogout, onUserUpdate }) {
  const myName = user?.name || "User";

  const [notification, setNotification] = useState(null);

  const showNotification = (type, message, title) => {
    setNotification({
      type,
      message,
      title,
      id: Date.now()
    });
  };

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [expenseGroupId, setExpenseGroupId] = useState(null);

  const [groups, setGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);

  const [expenses, setExpenses] = useState([]);
  const [expensesLoading, setExpensesLoading] = useState(true);

  const [settlements, setSettlements] = useState([]);
  const [settlementsLoading, setSettlementsLoading] = useState(true);

  // FETCH GROUPS
  useEffect(() => {
    const fetchGroups = async () => {
      const token = localStorage.getItem("splitSmartToken");

      if (!token) {
        setGroups([]);
        setGroupsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/groups`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load groups");
        }

        setGroups((data.groups || []).map(formatGroup));
      } catch (error) {
        console.error("Fetch Groups Error:", error);

        showNotification(
          "error",
          error.message || "Unable to load your groups.",
          "Groups Loading Failed"
        );
      } finally {
        setGroupsLoading(false);
      }
    };

    fetchGroups();
  }, []);

  // FETCH EXPENSES
  useEffect(() => {
    const fetchExpenses = async () => {
      const token = localStorage.getItem("splitSmartToken");

      if (!token) {
        setExpenses([]);
        setExpensesLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/expenses`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load expenses");
        }

        setExpenses((data.expenses || []).map(formatExpense));
      } catch (error) {
        console.error("Fetch Expenses Error:", error);

        showNotification(
          "error",
          error.message || "Unable to load your expenses.",
          "Expenses Loading Failed"
        );
      } finally {
        setExpensesLoading(false);
      }
    };

    fetchExpenses();
  }, []);

  // FETCH SETTLEMENTS FROM MONGODB
  useEffect(() => {
    const fetchSettlements = async () => {
      const token = localStorage.getItem("splitSmartToken");

      if (!token) {
        setSettlements([]);
        setSettlementsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/settlements`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Could not load settlements"
          );
        }

        setSettlements(
          (data.settlements || []).map(formatSettlement)
        );
      } catch (error) {
        console.error("Fetch Settlements Error:", error);

        showNotification(
          "error",
          error.message || "Unable to load settlements.",
          "Settlements Loading Failed"
        );
      } finally {
        setSettlementsLoading(false);
      }
    };

    fetchSettlements();
  }, []);

  // REFRESH DASHBOARD DATA AFTER AI ACTIONS
  useEffect(() => {
    const refreshDashboardData = async () => {
      const token = localStorage.getItem("splitSmartToken");

      if (!token) return;

      setGroupsLoading(true);
      setExpensesLoading(true);
      setSettlementsLoading(true);

      try {
        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [groupsResponse, expensesResponse, settlementsResponse] =
          await Promise.all([
            fetch(`${API_URL}/groups`, { headers }),
            fetch(`${API_URL}/expenses`, { headers }),
            fetch(`${API_URL}/settlements`, { headers })
          ]);

        const [groupsData, expensesData, settlementsData] =
          await Promise.all([
            groupsResponse.json(),
            expensesResponse.json(),
            settlementsResponse.json()
          ]);

        if (
          !groupsResponse.ok ||
          !groupsData.success ||
          !expensesResponse.ok ||
          !expensesData.success ||
          !settlementsResponse.ok ||
          !settlementsData.success
        ) {
          throw new Error("Unable to refresh SplitSmart data.");
        }

        setGroups((groupsData.groups || []).map(formatGroup));
        setExpenses((expensesData.expenses || []).map(formatExpense));
        setSettlements(
          (settlementsData.settlements || []).map(formatSettlement)
        );

        console.log("SplitSmart dashboard data refreshed.");
      } catch (error) {
        console.error("Dashboard Refresh Error:", error);
      } finally {
        setGroupsLoading(false);
        setExpensesLoading(false);
        setSettlementsLoading(false);
      }
    };

    window.addEventListener(
      "splitsmart-data-refresh",
      refreshDashboardData
    );

    return () => {
      window.removeEventListener(
        "splitsmart-data-refresh",
        refreshDashboardData
      );
    };
  }, []);

  const myBalance = calculateMyBalance(expenses, myName);

  const totalExpenses = expenses.reduce(
    (total, expense) =>
      total + (Number(expense.amount) || 0),
    0
  );

  // CREATE GROUP
  const handleCreateGroup = async (newGroup) => {
    const token = localStorage.getItem("splitSmartToken");

    if (!token) {
      showNotification(
        "error",
        "Please login again to create a group.",
        "Authentication Required"
      );
      return false;
    }

    try {
      const response = await fetch(`${API_URL}/groups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newGroup.name,
          description: newGroup.description,
          members: newGroup.memberNames
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not create group");
      }

      const createdGroup = formatGroup(data.group);

      setGroups((previous) => [
        createdGroup,
        ...previous
      ]);

      showNotification(
        "success",
        `Your group "${createdGroup.name}" has been created successfully.`,
        "Group Created"
      );

      setActivePage("My Groups");

      return true;
    } catch (error) {
      console.error("Create Group Error:", error);

      showNotification(
        "error",
        error.message || "Unable to create group.",
        "Group Creation Failed"
      );

      return false;
    }
  };

  // VIEW GROUP
  const handleViewGroup = (group) => {
    setSelectedGroup(group);
    setActivePage("Group Details");
  };

  // OPEN EXPENSE FORM FOR SELECTED GROUP
  const openExpenseForGroup = () => {
    setExpenseGroupId(selectedGroup?.id ?? null);
    setActivePage("Expenses");
  };

  // RETURN TO GROUP DETAILS AFTER EXPENSE SAVED
  const handleGroupExpenseSaved = () => {
    setExpenseGroupId(null);
    setActivePage("Group Details");
  };

  // SIDEBAR NAVIGATION
  const handleSidebarNavigation = (page) => {
    setExpenseGroupId(null);
    setActivePage(page);
    setSidebarOpen(false);
  };

  // DELETE GROUP
  const handleDeleteGroup = async (groupId) => {
    const token = localStorage.getItem("splitSmartToken");

    if (!token) {
      showNotification(
        "error",
        "Please login again to delete a group.",
        "Authentication Required"
      );
      return false;
    }

    try {
      const response = await fetch(
        `${API_URL}/groups/${groupId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not delete group");
      }

      setGroups((previous) =>
        previous.filter(
          (group) => String(group.id) !== String(groupId)
        )
      );

      setExpenses((previous) =>
        previous.filter(
          (expense) =>
            String(expense.groupId) !== String(groupId)
        )
      );

      setSettlements((previous) =>
        previous.filter(
          (settlement) =>
            String(settlement.groupId) !== String(groupId)
        )
      );

      if (String(selectedGroup?.id) === String(groupId)) {
        setSelectedGroup(null);
        setActivePage("My Groups");
      }

      showNotification(
        "success",
        "The group has been deleted successfully.",
        "Group Deleted"
      );

      return true;
    } catch (error) {
      console.error("Delete Group Error:", error);

      showNotification(
        "error",
        error.message || "Unable to delete group.",
        "Group Deletion Failed"
      );

      return false;
    }
  };

  const summaryItems = [
    {
      title: "Total Expenses",
      value: formatMoney(totalExpenses),
      note: "Across all groups",
      icon: Wallet,
      color: "icon-purple"
    },
    {
      title: "You Owe",
      value: formatMoney(myBalance.youOwe),
      note: "Your net amount to pay",
      icon: ArrowUpRight,
      color: "icon-orange"
    },
    {
      title: "You Are Owed",
      value: formatMoney(myBalance.youAreOwed),
      note: "Your net amount to receive",
      icon: ArrowDownLeft,
      color: "icon-green"
    },
    {
      title: "Active Groups",
      value: groups.length,
      note: "Groups you're part of",
      icon: Users,
      color: "icon-blue"
    }
  ];

  // DASHBOARD PAGE
  const renderDashboard = () => (
    <>
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {myName}! Here's your expense overview.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            setExpenseGroupId(null);
            setActivePage("Expenses");
          }}
        >
          <Plus size={17} />
          Add Expense
        </button>
      </div>

      <SystemBanner />

      <section className="summary-grid">
        {summaryItems.map((item) => {
          const Icon = item.icon;

          return (
            <div className="summary-card" key={item.title}>
              <div className="summary-top">
                <span>{item.title}</span>

                <div className={`summary-icon ${item.color}`}>
                  <Icon size={19} />
                </div>
              </div>

              <strong className="summary-value">
                {item.value}
              </strong>

              <span className="summary-note">
                {item.note}
              </span>
            </div>
          );
        })}
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-heading">
            <h2>Recent Expenses</h2>

            <button onClick={() => setActivePage("Expenses")}>
              View All
            </button>
          </div>

          {expensesLoading ? (
            <div className="empty-state">
              Loading expenses...
            </div>
          ) : expenses.length === 0 ? (
            <div className="empty-state">
              No expenses added yet.
            </div>
          ) : (
            expenses.slice(0, 4).map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
              />
            ))
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <h2>My Groups</h2>

            <button onClick={() => setActivePage("My Groups")}>
              View All
            </button>
          </div>

          {groupsLoading ? (
            <div className="empty-state">
              Loading groups...
            </div>
          ) : groups.length === 0 ? (
            <div className="empty-state">
              No groups created yet.
            </div>
          ) : (
            <div className="group-grid">
              {groups.slice(0, 4).map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  expenses={expenses}
                  onViewGroup={handleViewGroup}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );

  // PAGE NAVIGATION
  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return renderDashboard();

      case "My Groups":
        return (
          <Groups
            groups={groups}
            expenses={expenses}
            groupsLoading={groupsLoading}
            myName={myName}
            onCreateGroup={handleCreateGroup}
            onViewGroup={handleViewGroup}
            onDeleteGroup={handleDeleteGroup}
            onNotify={showNotification}
          />
        );

      case "Expenses":
        return (
          <Expenses
            groups={groups}
            expenses={expenses}
            setExpenses={setExpenses}
            initialGroupId={expenseGroupId}
            autoOpenForm={expenseGroupId !== null}
            onExpenseSaved={handleGroupExpenseSaved}
            onNotify={showNotification}
          />
        );

      case "Settlements":
        return (
          <Settlements
            groups={groups}
            expenses={expenses}
            settlements={settlements}
            setSettlements={setSettlements}
            onNotify={showNotification}
          />
        );

      case "Group Details":
        return selectedGroup ? (
          <GroupDetails
            group={selectedGroup}
            expenses={expenses}
            settlements={settlements}
            onBack={() => setActivePage("My Groups")}
            onAddExpense={openExpenseForGroup}
          />
        ) : (
          <div className="panel">
            <p>Select a group to view its details.</p>

            <button
              className="primary-btn"
              onClick={() => setActivePage("My Groups")}
            >
              Go to My Groups
            </button>
          </div>
        );

      case "Reports":
        return (
          <Reports
            groups={groups}
            expenses={expenses}
            settlements={settlements}
          />
        );
        case "Audit History":
  return <AuditHistory />;

      case "Settings":
        return (
          <Settings
            user={user}
            onLogout={onLogout}
            onUserUpdate={onUserUpdate}
          />
        );

      default:
        return renderDashboard();
    }
  };

  return (
    <div className="app-layout">
      <Navbar
        user={user}
        onMenuClick={() => setSidebarOpen(true)}
        onNavigate={handleSidebarNavigation}
        onLogout={onLogout}
        expenses={expenses}
        groups={groups}
      />

      <Notification
        notification={notification}
        onClose={() => setNotification(null)}
      />

      <Sidebar
        activePage={activePage}
        setActivePage={handleSidebarNavigation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
      />

      <main className="main-content">
        <div className="dashboard-container">
          {renderPage()}
        </div>
      </main>

      {/* SPLITSMART AI ASSISTANT */}
      <ChatAssistant />
    </div>
  );
}

export default Dashboard;
