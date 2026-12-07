
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01
    },

    category: {
      type: String,
      default: "Food"
    },

    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true
    },

    groupName: {
      type: String,
      required: true
    },

    paidBy: {
      type: String,
      required: true
    },

    participants: {
      type: [String],
      required: true
    },

    splitType: {
      type: String,
      enum: ["equal", "unequal"],
      default: "equal"
    },

    shares: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    date: {
      type: String,
      required: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Expense", expenseSchema);
