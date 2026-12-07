
import React from "react";
import {
  ArrowLeft,
  Plus,
  Users,
  Wallet,
  Receipt,
  CheckCircle,
  ArrowRightLeft
} from "lucide-react";

function formatMoney(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function GroupDetails({
  group,
  expenses = [],
  settlements = [],
  onBack,
  onAddExpense
}) {
  if (!group) return null;

  const groupExpenses = expenses
    .filter((expense) => String(expense.groupId) === String(group.id))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const groupSettlements = settlements
    .filter((item) => String(item.groupId) === String(group.id))
    .slice()
    .reverse();

  const totalExpenses = groupExpenses.reduce(
    (total, expense) => total + (Number(expense.amount) || 0),
    0
  );

  const totalSettled = groupSettlements.reduce(
    (total, item) => total + (Number(item.amount) || 0),
    0
  );

  const members = [
    ...new Set([
      ...(group.memberNames || []),
      ...groupExpenses.flatMap((expense) => [
        expense.paidBy,
        ...Object.keys(expense.shares || {})
      ]),
      ...groupSettlements.flatMap((item) => [item.from, item.to])
    ])
  ].filter(Boolean);

  const memberBalances = members.map((name) => {
    let paid = 0;
    let share = 0;
    let settlementPaid = 0;
    let settlementReceived = 0;

    groupExpenses.forEach((expense) => {
      if (expense.paidBy === name) {
        paid += Number(expense.amount) || 0;
      }

      share += Number(expense.shares?.[name]) || 0;
    });

    groupSettlements.forEach((settlement) => {
      if (settlement.from === name) {
        settlementPaid += Number(settlement.amount) || 0;
      }

      if (settlement.to === name) {
        settlementReceived += Number(settlement.amount) || 0;
      }
    });

    const balance = paid - share + settlementPaid - settlementReceived;

    return {
      name,
      paid,
      share,
      settlementPaid,
      settlementReceived,
      balance
    };
  });

  return (
    <div className="group-details-page">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to Groups
      </button>

      <div className="dashboard-heading">
        <div>
          <h1>{group.name}</h1>
          <p>{group.description || "Shared group expenses"}</p>
        </div>

        <button className="primary-btn" onClick={onAddExpense}>
          <Plus size={17} />
          Add Expense
        </button>
      </div>

      <section className="summary-grid">
        <div className="summary-card">
          <div className="summary-top">
            <span>Total Expenses</span>
            <div className="summary-icon icon-purple">
              <Wallet size={19} />
            </div>
          </div>
          <strong className="summary-value">
            {formatMoney(totalExpenses)}
          </strong>
          <span className="summary-note">Total group spending</span>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <span>Total Members</span>
            <div className="summary-icon icon-blue">
              <Users size={19} />
            </div>
          </div>
          <strong className="summary-value">{members.length}</strong>
          <span className="summary-note">Group participants</span>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <span>Total Transactions</span>
            <div className="summary-icon icon-green">
              <Receipt size={19} />
            </div>
          </div>
          <strong className="summary-value">
            {groupExpenses.length}
          </strong>
          <span className="summary-note">Recorded expenses</span>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <span>Settled Amount</span>
            <div className="summary-icon icon-green">
              <CheckCircle size={19} />
            </div>
          </div>
          <strong className="summary-value">
            {formatMoney(totalSettled)}
          </strong>
          <span className="summary-note">Payments marked as paid</span>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-heading">
            <h2>Members & Balances</h2>
          </div>

          {memberBalances.length === 0 ? (
            <div className="empty-state">No members found.</div>
          ) : (
            <div className="member-balance-list">
              {memberBalances.map((member) => (
                <div className="member-balance-row" key={member.name}>
                  <div>
                    <strong>{member.name}</strong>
                    <p>Paid: {formatMoney(member.paid)}</p>
                    <p>Share: {formatMoney(member.share)}</p>
                    <p>
                      Settlement paid: {formatMoney(member.settlementPaid)}
                    </p>
                    <p>
                      Settlement received:{" "}
                      {formatMoney(member.settlementReceived)}
                    </p>
                  </div>

                  <div className="member-net-balance">
                    <strong>
                      {formatMoney(Math.abs(member.balance))}
                    </strong>
                    <span>
                      {member.balance > 0.009
                        ? "Gets back"
                        : member.balance < -0.009
                        ? "Still owes"
                        : "Settled"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <h2>Expense History</h2>
          </div>

          {groupExpenses.length === 0 ? (
            <div className="empty-state">
              No expenses in this group yet.
            </div>
          ) : (
            <div className="group-expense-list">
              {groupExpenses.map((expense) => (
                <div className="group-expense-row" key={expense.id}>
                  <div className="expense-history-icon">
                    <Receipt size={18} />
                  </div>

                  <div className="group-expense-info">
                    <strong>{expense.title}</strong>
                    <span>
                      Paid by {expense.paidBy || "Unknown"}
                    </span>
                    <small>
                      {expense.date
                        ? new Date(expense.date).toLocaleDateString("en-IN")
                        : ""}
                    </small>
                  </div>

                  <strong>{formatMoney(expense.amount)}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="panel group-settlement-history">
        <div className="panel-heading">
          <h2>Settlement History</h2>
        </div>

        {groupSettlements.length === 0 ? (
          <div className="empty-state">
            No payments have been marked as paid yet.
          </div>
        ) : (
          <div className="settlement-history-list">
            {groupSettlements.map((settlement) => (
              <div className="settlement-history-row" key={settlement.id}>
                <div className="expense-history-icon">
                  <ArrowRightLeft size={18} />
                </div>

                <div>
                  <strong>
                    {settlement.from} paid {settlement.to}
                  </strong>
                  <span>
                    {new Date(settlement.date).toLocaleString("en-IN")}
                  </span>
                </div>

                <strong>{formatMoney(settlement.amount)}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default GroupDetails;
