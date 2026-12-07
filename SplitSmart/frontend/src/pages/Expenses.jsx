
import React, { useState, useEffect } from "react";
import {
  Plus,
  Receipt,
  Trash2,
  Pencil,
  X,
  Calculator,
  Users,
  Wallet
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Expenses({
  groups,
  expenses,
  setExpenses,
  initialGroupId = null,
  autoOpenForm = false,
  onExpenseSaved,
  onNotify
}) {
  const preferredGroup =
    groups.find(
      (group) => String(group.id) === String(initialGroupId)
    ) || groups[0];

  const createEmptyForm = (group = preferredGroup) => ({
    title: "",
    amount: "",
    category: "Food",
    groupId: group?.id || "",
    paidBy: group?.memberNames?.[0] || "",
    participants: group?.memberNames || [],
    splitType: "equal",
    shares: {},
    date: new Date().toISOString().split("T")[0]
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => createEmptyForm());
  const [deleteTarget, setDeleteTarget] = useState(null);

  // API loading states
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const selectedGroup = groups.find(
    (group) => String(group.id) === String(form.groupId)
  );

  const memberNames = selectedGroup?.memberNames || [];
  const selectedMembers = form.participants;
  const amount = Number(form.amount);

  useEffect(() => {
    if (autoOpenForm && initialGroupId !== null) {
      const group = groups.find(
        (item) => String(item.id) === String(initialGroupId)
      );

      if (group) {
        setEditingId(null);
        setForm(createEmptyForm(group));
        setShowForm(true);
      }
    }
  }, [autoOpenForm, initialGroupId, groups]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(createEmptyForm(preferredGroup));
    setShowForm(true);
  };

  const closeForm = () => {
    if (isSaving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(createEmptyForm(preferredGroup));
  };

  const handleGroupChange = (groupId) => {
    const group = groups.find(
      (item) => String(item.id) === String(groupId)
    );

    setForm((previous) => ({
      ...previous,
      groupId,
      paidBy: group?.memberNames?.[0] || "",
      participants: group?.memberNames || [],
      shares: {}
    }));
  };

  const toggleParticipant = (name) => {
    setForm((previous) => {
      const exists = previous.participants.includes(name);

      return {
        ...previous,
        participants: exists
          ? previous.participants.filter((person) => person !== name)
          : [...previous.participants, name],
        shares: {
          ...previous.shares,
          [name]: previous.shares[name] || ""
        }
      };
    });
  };

  const equalShare =
    selectedMembers.length > 0 && amount > 0
      ? amount / selectedMembers.length
      : 0;

  const customTotal = selectedMembers.reduce(
    (total, name) => total + (Number(form.shares[name]) || 0),
    0
  );

  // CREATE / UPDATE EXPENSE - MONGODB
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSaving) return;

    if (!selectedGroup) {
      onNotify?.("error", "Please select a valid group.", "Invalid Group");
      return;
    }

    if (!form.title.trim()) {
      onNotify?.(
        "error",
        "Please enter an expense name.",
        "Missing Expense Name"
      );
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      onNotify?.("error", "Enter a valid expense amount.", "Invalid Amount");
      return;
    }

    if (!form.paidBy || selectedMembers.length === 0) {
      onNotify?.(
        "error",
        "Select the payer and at least one participant.",
        "Missing Participants"
      );
      return;
    }

    if (!selectedMembers.includes(form.paidBy)) {
      onNotify?.(
        "error",
        "The person who paid must be included in the participants.",
        "Invalid Payer"
      );
      return;
    }

    let shares = {};

    // Equal split calculation
    if (form.splitType === "equal") {
      const baseShare =
        Math.floor((amount / selectedMembers.length) * 100) / 100;

      let remainingPaise =
        Math.round(amount * 100) -
        Math.round(baseShare * 100) * selectedMembers.length;

      selectedMembers.forEach((name) => {
        const extraPaise = remainingPaise > 0 ? 1 : 0;

        shares[name] =
          (Math.round(baseShare * 100) + extraPaise) / 100;

        remainingPaise -= extraPaise;
      });
    } else {
      // Unequal split calculation
      selectedMembers.forEach((name) => {
        shares[name] = Number(form.shares[name] || 0);
      });

      const validShares = selectedMembers.every(
        (name) => Number.isFinite(shares[name]) && shares[name] >= 0
      );

      const assignedTotal = Object.values(shares).reduce(
        (total, share) => total + share,
        0
      );

      if (
        !validShares ||
        Math.abs(assignedTotal - amount) > 0.009
      ) {
        onNotify?.(
          "error",
          "Custom shares must add up exactly to the total expense.",
          "Invalid Split Amount"
        );
        return;
      }
    }

    // Data sent to backend
    const expenseData = {
      title: form.title.trim(),
      amount: Math.round(amount * 100) / 100,
      category: form.category,
      groupId: selectedGroup.id,
      paidBy: form.paidBy,
      participants: selectedMembers,
      splitType: form.splitType,
      shares,
      date: form.date
    };

    const isNewExpense = !editingId;
    const token = localStorage.getItem("splitSmartToken");

    if (!token) {
      onNotify?.(
        "error",
        "Please login again to manage expenses.",
        "Authentication Required"
      );
      return;
    }

    setIsSaving(true);

    try {
      const url = editingId
        ? `${API_URL}/expenses/${editingId}`
        : `${API_URL}/expenses`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(expenseData)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save expense");
      }

      // Update frontend only after MongoDB confirms success
      const savedExpense = {
        ...data.expense,
        id: data.expense.id || data.expense._id,
        groupId:
          data.expense.groupId ||
          data.expense.group ||
          selectedGroup.id,
        groupName: data.expense.groupName || selectedGroup.name
      };

      if (isNewExpense) {
        setExpenses((previous) => [
          savedExpense,
          ...previous
        ]);

        onNotify?.(
          "success",
          "Your expense has been added successfully.",
          "Expense Added"
        );
      } else {
        setExpenses((previous) =>
          previous.map((item) =>
            String(item.id) === String(editingId)
              ? savedExpense
              : item
          )
        );

        onNotify?.(
          "success",
          "Your expense details have been updated successfully.",
          "Expense Updated"
        );
      }

      setShowForm(false);
      setEditingId(null);
      setForm(createEmptyForm(preferredGroup));

      if (isNewExpense && initialGroupId !== null) {
        onExpenseSaved?.();
      }
    } catch (error) {
      console.error("Save Expense Error:", error);

      onNotify?.(
        "error",
        error.message || "Unable to save expense.",
        "Expense Saving Failed"
      );
    } finally {
      setIsSaving(false);
    }
  };

  // EDIT EXPENSE
  const handleEdit = (expense) => {
    setEditingId(expense.id);

    setForm({
      title: expense.title,
      amount: String(expense.amount),
      category: expense.category,
      groupId: expense.groupId,
      paidBy: expense.paidBy,
      participants: expense.participants || [],
      splitType: expense.splitType,
      shares: expense.shares || {},
      date: expense.date
    });

    setShowForm(true);
  };

  // OPEN DELETE CONFIRMATION
  const handleDelete = (expense) => {
    setDeleteTarget(expense);
  };

  // DELETE EXPENSE - MONGODB
  const confirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    const token = localStorage.getItem("splitSmartToken");

    if (!token) {
      onNotify?.(
        "error",
        "Please login again to delete expenses.",
        "Authentication Required"
      );
      return;
    }

    const deletedExpense = deleteTarget;

    setIsDeleting(true);

    try {
      const response = await fetch(
        `${API_URL}/expenses/${deletedExpense.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not delete expense");
      }

      setExpenses((previous) =>
        previous.filter(
          (expense) =>
            String(expense.id) !== String(deletedExpense.id)
        )
      );

      setDeleteTarget(null);

      onNotify?.(
        "success",
        `"${deletedExpense.title}" has been deleted successfully.`,
        "Expense Deleted"
      );
    } catch (error) {
      console.error("Delete Expense Error:", error);

      onNotify?.(
        "error",
        error.message || "Unable to delete expense.",
        "Expense Deletion Failed"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const totalExpenses = expenses.reduce(
    (total, item) => total + (Number(item.amount) || 0),
    0
  );

  const getMemberShare = (expense, name) =>
    Number(expense.shares?.[name] || 0);

  return (
    <div className="expenses-page">
      <div className="dashboard-heading">
        <div>
          <h1>Expenses</h1>
          <p>Track, split and manage your group expenses.</p>
        </div>

        <button
          className="primary-btn"
          onClick={openCreateForm}
          disabled={groups.length === 0}
        >
          <Plus size={17} />
          Add Expense
        </button>
      </div>

      <div className="expense-summary-grid">
        <div className="expense-summary-card">
          <div className="expense-summary-icon icon-purple">
            <Wallet size={20} />
          </div>
          <span>Total Expenses</span>
          <strong>
            ₹{totalExpenses.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </strong>
        </div>

        <div className="expense-summary-card">
          <div className="expense-summary-icon icon-blue">
            <Receipt size={20} />
          </div>
          <span>Number of Expenses</span>
          <strong>{expenses.length}</strong>
        </div>

        <div className="expense-summary-card">
          <div className="expense-summary-icon icon-green">
            <Users size={20} />
          </div>
          <span>Groups</span>
          <strong>{groups.length}</strong>
        </div>
      </div>

      {showForm && (
        <div className="panel expense-form-panel">
          <div className="panel-heading">
            <div>
              <h2>{editingId ? "Edit Expense" : "Add New Expense"}</h2>
              <p className="form-description">
                Enter the bill details and choose how to split it.
              </p>
            </div>

            <button
              className="close-form-btn"
              onClick={closeForm}
              disabled={isSaving}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="expense-form-grid">
              <div className="expense-field">
                <label>Expense Name</label>
                <input
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="Example: Dinner"
                  required
                />
              </div>

              <div className="expense-field">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => updateField("amount", e.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div className="expense-field">
                <label>Group</label>
                <select
                  value={form.groupId}
                  onChange={(e) => handleGroupChange(e.target.value)}
                  disabled={initialGroupId !== null || Boolean(editingId)}
                  required
                >
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="expense-field">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                >
                  <option>Food</option>
                  <option>Shopping</option>
                  <option>Travel</option>
                  <option>Home</option>
                  <option>Entertainment</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="expense-field">
                <label>Who Paid?</label>
                <select
                  value={form.paidBy}
                  onChange={(e) => updateField("paidBy", e.target.value)}
                  required
                >
                  {memberNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="expense-field">
                <label>Expense Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => updateField("date", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="participant-section">
              <h3>Select Participants</h3>
              <p>Choose who should share this expense.</p>

              <div className="participant-list">
                {memberNames.map((name) => (
                  <label className="participant-option" key={name}>
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(name)}
                      onChange={() => toggleParticipant(name)}
                    />
                    <span>{name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="split-section">
              <h3>Split Method</h3>

              <div className="split-method-options">
                <button
                  type="button"
                  className={
                    form.splitType === "equal"
                      ? "split-choice selected"
                      : "split-choice"
                  }
                  onClick={() => updateField("splitType", "equal")}
                >
                  <Calculator size={18} />
                  Equal Split
                </button>

                <button
                  type="button"
                  className={
                    form.splitType === "unequal"
                      ? "split-choice selected"
                      : "split-choice"
                  }
                  onClick={() => updateField("splitType", "unequal")}
                >
                  <Wallet size={18} />
                  Unequal Split
                </button>
              </div>

              {form.splitType === "equal" ? (
                <div className="split-preview">
                  {selectedMembers.length > 0 && amount > 0
                    ? `Each member pays approximately ₹${equalShare.toFixed(2)}. Any rounding remainder is assigned to the first members.`
                    : "Enter an amount and select participants to see their shares."}
                </div>
              ) : (
                <div className="custom-shares">
                  {selectedMembers.map((name) => (
                    <div className="custom-share-row" key={name}>
                      <label>{name}</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Share amount"
                        value={form.shares[name] ?? ""}
                        onChange={(e) =>
                          setForm((previous) => ({
                            ...previous,
                            shares: {
                              ...previous.shares,
                              [name]: e.target.value
                            }
                          }))
                        }
                      />
                    </div>
                  ))}

                  <div className="share-total">
                    <span>Assigned total</span>
                    <strong>₹{customTotal.toFixed(2)}</strong>
                    <span>
                      {Math.abs(customTotal - amount) <= 0.009
                        ? "Amount matches"
                        : `Remaining: ₹${(amount - customTotal).toFixed(2)}`}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="expense-form-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={closeForm}
                disabled={isSaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-btn"
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Save Expense"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel expense-list-panel">
        <div className="panel-heading">
          <h2>All Expenses</h2>
          <span className="expense-count">{expenses.length} records</span>
        </div>

        {expenses.length === 0 ? (
          <div className="groups-empty">
            <Receipt size={40} />
            <h3>No expenses yet</h3>
            <p>Add your first group expense to get started.</p>
          </div>
        ) : (
          <div className="expense-table-wrap">
            <table className="expense-table">
              <thead>
                <tr>
                  <th>Expense</th>
                  <th>Group</th>
                  <th>Paid By</th>
                  <th>Amount</th>
                  <th>Split</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id}>
                    <td>
                      <strong>{expense.title}</strong>
                      <small>{expense.date} · {expense.category}</small>
                    </td>

                    <td>{expense.groupName}</td>
                    <td>{expense.paidBy}</td>

                    <td className="table-amount">
                      ₹{Number(expense.amount).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span className="split-type-badge">
                        {expense.splitType === "equal" ? "Equal" : "Unequal"}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions">
                        <button
                          onClick={() => handleEdit(expense)}
                          title="Edit expense"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-action"
                          onClick={() => handleDelete(expense)}
                          title="Delete expense"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel expense-breakdown-panel">
        <div className="panel-heading">
          <h2>Expense Breakdown</h2>
        </div>

        {expenses.map((expense) => (
          <div className="breakdown-item" key={expense.id}>
            <div>
              <strong>{expense.title}</strong>
              <span>{expense.groupName}</span>
            </div>

            <div className="breakdown-shares">
              {(expense.participants || []).map((name) => (
                <span key={name}>
                  {name}: ₹{getMemberShare(expense, name).toFixed(2)}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          className="delete-modal-overlay"
          onClick={(e) => {
            if (
              e.target === e.currentTarget &&
              !isDeleting
            ) {
              setDeleteTarget(null);
            }
          }}
        >
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
          >
            <div className="delete-modal-icon">
              <Trash2 size={27} />
            </div>

            <h2 id="delete-modal-title">Delete Expense?</h2>

            <p>
              Are you sure you want to delete
              <strong> "{deleteTarget.title}" </strong>?
              This action cannot be undone.
            </p>

            <div className="delete-modal-actions">
              <button
                className="delete-cancel-btn"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                <Trash2 size={16} />
                {isDeleting ? "Deleting..." : "Delete Expense"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Expenses;
