
import React, { useEffect, useState } from "react";
import {
  History,
  PlusCircle,
  Pencil,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock,
  IndianRupee
} from "lucide-react";

import "../styles/audit-history.css";

const API_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function formatMoney(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getActionInfo(action) {
  switch (action) {
    case "EXPENSE_CREATED":
      return {
        label: "Created",
        icon: PlusCircle,
        className: "audit-created",
        description: "An expense was created"
      };

    case "EXPENSE_UPDATED":
      return {
        label: "Updated",
        icon: Pencil,
        className: "audit-updated",
        description: "An expense was updated"
      };

    case "EXPENSE_DELETED":
      return {
        label: "Deleted",
        icon: Trash2,
        className: "audit-deleted",
        description: "An expense was deleted"
      };

    default:
      return {
        label: action || "Activity",
        icon: History,
        className: "audit-default",
        description: "An activity was recorded"
      };
  }
}

function ExpenseDetails({ title, expense }) {
  if (!expense) return null;

  return (
    <div className="audit-expense-details">
      <h4>{title}</h4>

      <div className="audit-detail-grid">
        <div>
          <span>Expense</span>
          <strong>{expense.title || "—"}</strong>
        </div>

        <div>
          <span>Amount</span>
          <strong>{formatMoney(expense.amount)}</strong>
        </div>

        <div>
          <span>Category</span>
          <strong>{expense.category || "—"}</strong>
        </div>

        <div>
          <span>Group</span>
          <strong>{expense.groupName || "—"}</strong>
        </div>

        <div>
          <span>Paid By</span>
          <strong>{expense.paidBy || "—"}</strong>
        </div>

        <div>
          <span>Split Type</span>
          <strong>{expense.splitType || "equal"}</strong>
        </div>
      </div>
    </div>
  );
}

function AuditHistory() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchAuditHistory = async (currentPage = page) => {
    const token = localStorage.getItem("splitSmartToken");

    if (!token) {
      setError("Please login again to view audit history.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/audit?page=${currentPage}&limit=20`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load audit history."
        );
      }

      setAuditLogs(data.auditLogs || []);
      setTotal(data.total || 0);
      setTotalPages(Math.max(1, data.totalPages || 1));
    } catch (err) {
      console.error("Audit History Error:", err);
      setError(err.message || "Unable to load audit history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditHistory(page);
  }, [page]);

  const handleRefresh = () => {
    fetchAuditHistory(page);
  };

  return (
    <div className="audit-page">
      <div className="audit-heading">
        <div>
          <div className="audit-title-row">
            <div className="audit-heading-icon">
              <History size={24} />
            </div>
            <h1>Audit History</h1>
          </div>

          <p>
            Track all your expense activities and changes.
          </p>
        </div>

        <button
          className="audit-refresh-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "audit-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="audit-summary-card">
        <div className="audit-summary-icon">
          <History size={23} />
        </div>

        <div>
          <span>Total Activities</span>
          <strong>{total}</strong>
        </div>
      </div>

      {loading ? (
        <div className="audit-empty-state">
          <RefreshCw size={28} className="audit-spin" />
          <p>Loading your activity history...</p>
        </div>
      ) : error ? (
        <div className="audit-empty-state audit-error">
          <p>{error}</p>
          <button onClick={handleRefresh}>Try Again</button>
        </div>
      ) : auditLogs.length === 0 ? (
        <div className="audit-empty-state">
          <History size={38} />
          <h3>No activity yet</h3>
          <p>
            Your expense creation, updates and deletions
            will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="audit-list">
            {auditLogs.map((log) => {
              const actionInfo = getActionInfo(log.action);
              const Icon = actionInfo.icon;

              const details = log.details || {};

              const expense =
                details.newExpense ||
                details.updatedExpense ||
                details.deletedExpense ||
                {};

              return (
                <article
                  className="audit-card"
                  key={log._id}
                >
                  <div className={`audit-action-icon ${actionInfo.className}`}>
                    <Icon size={19} />
                  </div>

                  <div className="audit-card-content">
                    <div className="audit-card-top">
                      <div>
                        <span className={`audit-badge ${actionInfo.className}`}>
                          {actionInfo.label}
                        </span>

                        <h3>
                          {expense.title || actionInfo.description}
                        </h3>
                      </div>

                      <span className="audit-date">
                        <Clock size={14} />
                        {formatDate(log.createdAt)}
                      </span>
                    </div>

                    {log.action === "EXPENSE_UPDATED" ? (
                      <div className="audit-comparison">
                        <ExpenseDetails
                          title="Previous Details"
                          expense={details.previousExpense}
                        />

                        <ExpenseDetails
                          title="Updated Details"
                          expense={details.updatedExpense}
                        />
                      </div>
                    ) : (
                      <ExpenseDetails
                        title="Expense Details"
                        expense={expense}
                      />
                    )}

                    {expense.amount !== undefined && (
                      <div className="audit-amount">
                        <IndianRupee size={15} />
                        {formatMoney(expense.amount)}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="audit-pagination">
            <span>
              Page {page} of {totalPages} · {total} activities
            </span>

            <div>
              <button
                onClick={() => setPage((previous) => previous - 1)}
                disabled={page <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() => setPage((previous) => previous + 1)}
                disabled={page >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AuditHistory;
