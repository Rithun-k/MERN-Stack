import React from "react";
import {
  ChartNoAxesColumnIncreasing,
  Wallet,
  Receipt,
  Users,
  TrendingUp
} from "lucide-react";

function formatMoney(amount) {
  return `₹${Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function Reports({ groups = [], expenses = [], settlements = [] }) {
  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + (Number(expense.amount) || 0),
    0
  );

  const averageExpense =
    expenses.length > 0 ? totalExpenses / expenses.length : 0;

  const groupReports = groups.map((group) => {
    const groupExpenses = expenses.filter(
      (expense) => String(expense.groupId) === String(group.id)
    );

    const total = groupExpenses.reduce(
      (sum, expense) => sum + (Number(expense.amount) || 0),
      0
    );

    return {
      ...group,
      total,
      count: groupExpenses.length
    };
  });

  const maxGroupExpense = Math.max(
    ...groupReports.map((group) => group.total),
    1
  );

  const categoryReports = Object.entries(
    expenses.reduce((result, expense) => {
      const category = expense.category || "Other";
      result[category] = (result[category] || 0) +
        (Number(expense.amount) || 0);
      return result;
    }, {})
  )
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  const completedSettlements = settlements.filter(
    (settlement) => settlement.status === "completed"
  );

  const stats = [
    {
      title: "Total Spending",
      value: formatMoney(totalExpenses),
      note: "All recorded expenses",
      icon: Wallet,
      color: "report-purple"
    },
    {
      title: "Total Transactions",
      value: expenses.length,
      note: "Expenses recorded",
      icon: Receipt,
      color: "report-blue"
    },
    {
      title: "Average Expense",
      value: formatMoney(averageExpense),
      note: "Per transaction",
      icon: TrendingUp,
      color: "report-green"
    },
    {
      title: "Active Groups",
      value: groups.length,
      note: "Groups created",
      icon: Users,
      color: "report-orange"
    }
  ];

  return (
    <div className="extra-page">
      <div className="extra-page-heading">
        <div>
          <span className="page-eyebrow">ANALYTICS OVERVIEW</span>
          <h1>Reports</h1>
          <p>Understand your spending and group expense activity.</p>
        </div>
      </div>

      <section className="report-stat-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="report-stat-card" key={item.title}>
              <div className={`report-stat-icon ${item.color}`}>
                <Icon size={21} />
              </div>
              <span>{item.title}</span>
              <strong>{item.value}</strong>
              <small>{item.note}</small>
            </div>
          );
        })}
      </section>

      <section className="report-grid">
        <div className="extra-panel">
          <div className="extra-panel-heading">
            <div>
              <h2>Group-wise Spending</h2>
              <p>Compare expenses across your groups.</p>
            </div>
            <ChartNoAxesColumnIncreasing size={21} />
          </div>

          {groupReports.length === 0 ? (
            <div className="report-empty">No groups available yet.</div>
          ) : (
            <div className="report-bars">
              {groupReports.map((group) => (
                <div className="report-bar-item" key={group.id}>
                  <div className="report-bar-label">
                    <span>{group.name}</span>
                    <strong>{formatMoney(group.total)}</strong>
                  </div>

                  <div className="report-bar-track">
                    <div
                      className="report-bar-fill"
                      style={{
                        width: `${(group.total / maxGroupExpense) * 100}%`
                      }}
                    />
                  </div>

                  <small>{group.count} expense(s)</small>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="extra-panel">
          <div className="extra-panel-heading">
            <div>
              <h2>Category Breakdown</h2>
              <p>Where your money is being spent.</p>
            </div>
            <Wallet size={21} />
          </div>

          {categoryReports.length === 0 ? (
            <div className="report-empty">No category data available yet.</div>
          ) : (
            <div className="category-report-list">
              {categoryReports.map((item) => {
                const percentage =
                  totalExpenses > 0
                    ? (item.total / totalExpenses) * 100
                    : 0;

                return (
                  <div className="category-report-item" key={item.category}>
                    <div className="category-report-label">
                      <strong>{item.category}</strong>
                      <span>{formatMoney(item.total)}</span>
                    </div>

                    <div className="report-bar-track">
                      <div
                        className="category-report-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <small>{percentage.toFixed(1)}% of total spending</small>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="extra-panel report-table-panel">
        <div className="extra-panel-heading">
          <div>
            <h2>Group Expense Summary</h2>
            <p>Detailed transaction summary for each group.</p>
          </div>
        </div>

        <div className="report-table-scroll">
          <table className="report-table">
            <thead>
              <tr>
                <th>Group Name</th>
                <th>Members</th>
                <th>Transactions</th>
                <th>Total Expenses</th>
              </tr>
            </thead>

            <tbody>
              {groupReports.map((group) => (
                <tr key={group.id}>
                  <td>{group.name}</td>
                  <td>{group.members ?? group.memberNames?.length ?? 0}</td>
                  <td>{group.count}</td>
                  <td>{formatMoney(group.total)}</td>
                </tr>
              ))}

              {groupReports.length === 0 && (
                <tr>
                  <td colSpan="4" className="report-empty">
                    No group records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="extra-panel">
        <div className="extra-panel-heading">
          <div>
            <h2>Settlement Overview</h2>
            <p>Recorded settlement activity.</p>
          </div>
        </div>

        <div className="settlement-report-summary">
          <div>
            <span>Completed settlements</span>
            <strong>{completedSettlements.length}</strong>
          </div>
          <div>
            <span>Total settlement records</span>
            <strong>{settlements.length}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Reports;