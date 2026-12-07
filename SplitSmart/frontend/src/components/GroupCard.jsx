
import React from "react";
import { Users, ArrowUpRight, Trash2 } from "lucide-react";

function GroupCard({ group, expenses = [], onViewGroup, onDelete }) {
  const groupExpenses = expenses.filter(
    (expense) => String(expense.groupId) === String(group.id)
  );

  const totalExpenses = groupExpenses.reduce(
    (total, expense) => total + (Number(expense.amount) || 0),
    0
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onViewGroup?.(group);
    }
  };

  return (
    <div
      className="group-card"
      role="button"
      tabIndex={0}
      onClick={() => onViewGroup?.(group)}
      onKeyDown={handleKeyDown}
      style={{ cursor: "pointer" }}
    >
      <div className="group-card-top">
        <div className="group-icon">
          <Users size={21} />
        </div>

        <div className="group-card-actions">
          <span className="group-status">Active</span>

          <button
            type="button"
            className="group-delete-icon"
            title="Delete Group"
            aria-label={`Delete ${group.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(group);
            }}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="group-details">
        <h3>{group.name}</h3>
        <p>{group.members} members</p>
      </div>

      <div className="group-card-bottom">
        <div>
          <span>Total Expenses</span>

          <strong>
            ₹{totalExpenses.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </strong>

          <span>{groupExpenses.length} expenses</span>
        </div>

        <span className="group-arrow">
          <ArrowUpRight size={19} />
        </span>
      </div>
    </div>
  );
}

export default GroupCard;
