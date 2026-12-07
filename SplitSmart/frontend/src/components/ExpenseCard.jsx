import React from "react";
import {
  ShoppingBag,
  Utensils,
  Car,
  Home,
  Receipt
} from "lucide-react";

function ExpenseCard({ expense }) {
  const iconMap = {
    Food: Utensils,
    Shopping: ShoppingBag,
    Travel: Car,
    Home: Home,
    Other: Receipt
  };

  const Icon = iconMap[expense.category] || Receipt;

  return (
    <div className="expense-card">
      <div className="expense-icon">
        <Icon size={20} />
      </div>

      <div className="expense-details">
        <h4>{expense.title}</h4>
        <span>
          {expense.category} · {expense.date}
        </span>
      </div>

      <div className="expense-amount">
        <strong>₹{Number(expense.amount).toLocaleString("en-IN")}</strong>
        <span>{expense.paidBy}</span>
      </div>
    </div>
  );
}

export default ExpenseCard;