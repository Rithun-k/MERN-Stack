
import React, { useState } from "react";
import {
  ArrowRightLeft,
  CheckCircle,
  Wallet,
  Clock,
  Check
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function formatMoney(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function toCents(amount) {
  return Math.round((Number(amount) || 0) * 100);
}

function calculateGroupSettlement(group, expenses, settlements) {
  const groupExpenses = expenses.filter(
    (expense) => String(expense.groupId) === String(group.id)
  );

  const groupSettlements = settlements.filter(
    (settlement) => String(settlement.groupId) === String(group.id)
  );

  const balances = {};

  (group.memberNames || []).forEach((name) => {
    balances[name] = 0;
  });

  groupExpenses.forEach((expense) => {
    const payer = expense.paidBy;
    const amount = toCents(expense.amount);

    if (payer) {
      balances[payer] = (balances[payer] || 0) + amount;
    }

    (expense.participants || []).forEach((name) => {
      balances[name] =
        (balances[name] || 0) - toCents(expense.shares?.[name]);
    });

    Object.keys(expense.shares || {}).forEach((name) => {
      if (balances[name] === undefined) balances[name] = 0;
    });
  });

  groupSettlements.forEach((settlement) => {
    const amount = toCents(settlement.amount);

    balances[settlement.from] =
      (balances[settlement.from] || 0) + amount;

    balances[settlement.to] =
      (balances[settlement.to] || 0) - amount;
  });

  const debtors = Object.entries(balances)
    .filter(([, amount]) => amount < -1)
    .map(([name, amount]) => ({ name, amount: Math.abs(amount) }));

  const creditors = Object.entries(balances)
    .filter(([, amount]) => amount > 1)
    .map(([name, amount]) => ({ name, amount }));

  const transactions = [];

  let debtorIndex = 0;
  let creditorIndex = 0;

  while (
    debtorIndex < debtors.length &&
    creditorIndex < creditors.length
  ) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];

    const payment = Math.min(debtor.amount, creditor.amount);

    if (payment > 0) {
      transactions.push({
        id: `${group.id}-${debtor.name}-${creditor.name}-${payment}`,
        groupId: group.id,
        from: debtor.name,
        to: creditor.name,
        amount: payment / 100
      });
    }

    debtor.amount -= payment;
    creditor.amount -= payment;

    if (debtor.amount <= 1) debtorIndex++;
    if (creditor.amount <= 1) creditorIndex++;
  }

  return {
    balances,
    transactions,
    groupExpenses,
    groupSettlements,

    total: groupExpenses.reduce(
      (sum, expense) => sum + (Number(expense.amount) || 0),
      0
    ),

    pendingTotal: transactions.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    ),

    paidTotal: groupSettlements.reduce(
      (sum, settlement) => sum + Number(settlement.amount || 0),
      0
    )
  };
}

function Settlements({
  groups = [],
  expenses = [],
  settlements = [],
  setSettlements,
  onNotify
}) {
  const [savingTransactionId, setSavingTransactionId] = useState(null);

  // MARK PAYMENT AS PAID - MONGODB
  const markAsPaid = async (transaction) => {
    if (savingTransactionId) return;

    if (!setSettlements) {
      onNotify?.(
        "error",
        "Unable to update settlements.",
        "Update Failed"
      );
      return;
    }

    const token = localStorage.getItem("splitSmartToken");

    if (!token) {
      onNotify?.(
        "error",
        "Please login again to complete this payment.",
        "Authentication Required"
      );
      return;
    }

    setSavingTransactionId(transaction.id);

    try {
      const response = await fetch(`${API_URL}/settlements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          groupId: transaction.groupId,
          from: transaction.from,
          to: transaction.to,
          amount: transaction.amount,
          date: new Date().toISOString()
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not record settlement"
        );
      }

      const savedSettlement = {
        ...data.settlement,
        id: data.settlement.id || data.settlement._id,
        groupId:
          data.settlement.groupId ||
          transaction.groupId
      };

      // Update frontend only after MongoDB success
      setSettlements((previous) => [
        ...previous,
        savedSettlement
      ]);

      onNotify?.(
        "success",
        `${transaction.from} paid ${transaction.to} ${formatMoney(transaction.amount)}.`,
        "Payment Completed"
      );

    } catch (error) {
      console.error("Create Settlement Error:", error);

      onNotify?.(
        "error",
        error.message || "Unable to record payment.",
        "Settlement Failed"
      );

    } finally {
      setSavingTransactionId(null);
    }
  };

  const allResults = groups.map((group) => ({
    group,
    result: calculateGroupSettlement(group, expenses, settlements)
  }));

  const totalPending = allResults.reduce(
    (sum, item) => sum + item.result.pendingTotal,
    0
  );

  const totalPaid = settlements.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  return (
    <div className="settlements-page">
      <div className="dashboard-heading">
        <div>
          <h1>Settlements</h1>
          <p>Track pending payments and completed settlements.</p>
        </div>
      </div>

      <section className="summary-grid">
        <div className="summary-card">
          <div className="summary-top">
            <span>Pending Payments</span>
            <div className="summary-icon icon-orange">
              <Clock size={19} />
            </div>
          </div>

          <strong className="summary-value">
            {formatMoney(totalPending)}
          </strong>

          <span className="summary-note">
            Amount yet to be settled
          </span>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <span>Completed Payments</span>
            <div className="summary-icon icon-green">
              <CheckCircle size={19} />
            </div>
          </div>

          <strong className="summary-value">
            {formatMoney(totalPaid)}
          </strong>

          <span className="summary-note">
            Total marked as paid
          </span>
        </div>

        <div className="summary-card">
          <div className="summary-top">
            <span>Total Groups</span>
            <div className="summary-icon icon-blue">
              <Wallet size={19} />
            </div>
          </div>

          <strong className="summary-value">
            {groups.length}
          </strong>

          <span className="summary-note">
            Groups being tracked
          </span>
        </div>
      </section>

      {groups.length === 0 ? (
        <div className="panel groups-empty">
          <Wallet size={40} />
          <h3>No groups available</h3>
          <p>Create a group before calculating settlements.</p>
        </div>
      ) : (
        allResults.map(({ group, result }) => (
          <div className="panel settlement-group" key={group.id}>
            <div className="settlement-group-heading">
              <div>
                <h2>{group.name}</h2>
                <p>
                  {result.groupExpenses.length} expenses · Total{" "}
                  {formatMoney(result.total)}
                </p>
              </div>

              <span className="settlement-member-count">
                {Object.keys(result.balances).length} members
              </span>
            </div>

            <div className="settlement-stats">
              <div>
                <span>Pending</span>
                <strong>{formatMoney(result.pendingTotal)}</strong>
              </div>

              <div>
                <span>Paid</span>
                <strong>{formatMoney(result.paidTotal)}</strong>
              </div>
            </div>

            <h3 className="settlement-section-title">
              Member Balances
            </h3>

            <div className="balance-list">
              {Object.entries(result.balances).map(([name, balance]) => (
                <div className="balance-row" key={name}>
                  <div className="balance-avatar">
                    {name.charAt(0).toUpperCase()}
                  </div>

                  <strong>{name}</strong>

                  <span
                    className={
                      balance > 1
                        ? "balance-positive"
                        : balance < -1
                        ? "balance-negative"
                        : "balance-zero"
                    }
                  >
                    {balance > 1
                      ? `Gets back ${formatMoney(balance / 100)}`
                      : balance < -1
                      ? `Owes ${formatMoney(Math.abs(balance) / 100)}`
                      : "Settled"}
                  </span>
                </div>
              ))}
            </div>

            <div className="settlement-divider" />

            <h3 className="settlement-section-title">
              Pending Payments
            </h3>

            {result.transactions.length === 0 ? (
              <div className="settlement-complete">
                <CheckCircle size={19} />
                {result.groupExpenses.length === 0
                  ? "Add expenses to calculate settlements."
                  : "Everyone is settled up!"}
              </div>
            ) : (
              <div className="transaction-list">
                {result.transactions.map((transaction) => {
                  const isSaving =
                    savingTransactionId === transaction.id;

                  return (
                    <div
                      className="transaction-row"
                      key={transaction.id}
                    >
                      <div className="transaction-person">
                        <span className="transaction-avatar">
                          {transaction.from.charAt(0)}
                        </span>
                        <strong>{transaction.from}</strong>
                      </div>

                      <div className="transaction-arrow">
                        <ArrowRightLeft size={17} />
                      </div>

                      <div className="transaction-person">
                        <span className="transaction-avatar creditor-avatar">
                          {transaction.to.charAt(0)}
                        </span>
                        <strong>{transaction.to}</strong>
                      </div>

                      <strong className="transaction-amount">
                        {formatMoney(transaction.amount)}
                      </strong>

                      <button
                        className="settlement-paid-btn"
                        onClick={() => markAsPaid(transaction)}
                        disabled={savingTransactionId !== null}
                      >
                        <Check size={15} />
                        {isSaving ? "Saving..." : "Mark Paid"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="settlement-divider" />

            <h3 className="settlement-section-title">
              Completed Payments
            </h3>

            {result.groupSettlements.length === 0 ? (
              <div className="empty-state">
                No completed payments yet.
              </div>
            ) : (
              <div className="transaction-list">
                {result.groupSettlements.slice().reverse().map((settlement) => (
                  <div className="transaction-row" key={settlement.id}>
                    <div className="transaction-person">
                      <span className="transaction-avatar">
                        {settlement.from.charAt(0)}
                      </span>
                      <strong>{settlement.from}</strong>
                    </div>

                    <div className="transaction-arrow">
                      <ArrowRightLeft size={17} />
                    </div>

                    <div className="transaction-person">
                      <span className="transaction-avatar creditor-avatar">
                        {settlement.to.charAt(0)}
                      </span>
                      <strong>{settlement.to}</strong>
                    </div>

                    <strong className="transaction-amount">
                      {formatMoney(settlement.amount)}
                    </strong>

                    <span className="settlement-completed-label">
                      <CheckCircle size={15} />
                      Paid
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}

      <div className="panel settlement-history-panel">
        <div className="panel-heading">
          <h2>All Settlement History</h2>
        </div>

        {settlements.length === 0 ? (
          <div className="empty-state">
            No settlement history available yet.
          </div>
        ) : (
          <div className="settlement-history-list">
            {settlements.slice().reverse().map((settlement) => (
              <div
                className="settlement-history-row"
                key={settlement.id}
              >
                <div>
                  <strong>
                    {settlement.from} → {settlement.to}
                  </strong>

                  <span>{settlement.groupName}</span>

                  <small>
                    {new Date(settlement.date).toLocaleString("en-IN")}
                  </small>
                </div>

                <strong>
                  {formatMoney(settlement.amount)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Settlements;
