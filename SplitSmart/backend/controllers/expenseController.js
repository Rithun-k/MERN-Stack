
const logger = require("../config/logger");
const { recordAudit } = require("../utils/auditLogger");

const Expense = require("../models/Expense");
const Group = require("../models/Group");
const { validateExpenseData } = require("../utils/expenseValidator");

// Format MongoDB expense for frontend
const formatExpense = (expense) => ({
  id: expense._id.toString(),
  title: expense.title,
  amount: expense.amount,
  category: expense.category,
  groupId: expense.group.toString(),
  groupName: expense.groupName,
  paidBy: expense.paidBy,
  participants: expense.participants,
  splitType: expense.splitType,
  shares: expense.shares || {},
  date: expense.date
});

// Keep a safe copy of expense details for audit history
const getExpenseDetails = (expense) => ({
  title: expense.title,
  amount: expense.amount,
  category: expense.category,
  groupName: expense.groupName,
  paidBy: expense.paidBy,
  participants: expense.participants,
  splitType: expense.splitType,
  shares: expense.shares || {},
  date: expense.date
});

// Save audit history without interrupting the expense operation
const safelyRecordAudit = async (auditData) => {
  try {
    await recordAudit(auditData);
  } catch (error) {
    logger.error("Audit History Save Failed", {
      action: auditData.action,
      message: error.message
    });
  }
};

// Validate group ownership
const getOwnedGroup = async (groupId, userId) => {
  return Group.findOne({
    _id: groupId,
    createdBy: userId
  });
};

// GET ALL MY EXPENSES
exports.getMyExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({
      createdBy: req.userId
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: expenses.length,
      expenses: expenses.map(formatExpense)
    });
  } catch (error) {
    logger.error("Get Expenses Error:", {
      error: error.message
    });

    return res.status(500).json({
      success: false,
      message: "Server error while fetching expenses"
    });
  }
};

// CREATE EXPENSE
exports.createExpense = async (req, res) => {
  try {
    const { groupId } = req.body;

    if (!groupId) {
      return res.status(400).json({
        success: false,
        message: "Group is required"
      });
    }

    const group = await getOwnedGroup(groupId, req.userId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found"
      });
    }

    const validation = validateExpenseData({
      ...req.body,
      group
    });

    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error
      });
    }

    const expense = await Expense.create({
      ...validation.data,
      group: group._id,
      groupName: group.name,
      createdBy: req.userId
    });

    await safelyRecordAudit({
      action: "EXPENSE_CREATED",
      userId: req.userId,
      expenseId: expense._id,
      groupId: group._id,
      details: {
        newExpense: getExpenseDetails(expense)
      }
    });

    return res.status(201).json({
      success: true,
      message: "Expense created successfully",
      expense: formatExpense(expense)
    });
  } catch (error) {
    logger.error("Create Expense Error:", {
      error: error.message
    });

    return res.status(500).json({
      success: false,
      message: "Server error while creating expense"
    });
  }
};

// UPDATE EXPENSE
exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      createdBy: req.userId
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    const { groupId } = req.body;

    if (!groupId) {
      return res.status(400).json({
        success: false,
        message: "Group is required"
      });
    }

    const group = await getOwnedGroup(groupId, req.userId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found"
      });
    }

    const validation = validateExpenseData({
      ...req.body,
      group
    });

    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error
      });
    }

    const previousExpense = getExpenseDetails(expense);

    Object.assign(expense, validation.data, {
      group: group._id,
      groupName: group.name
    });

    await expense.save();

    await safelyRecordAudit({
      action: "EXPENSE_UPDATED",
      userId: req.userId,
      expenseId: expense._id,
      groupId: group._id,
      details: {
        previousExpense,
        updatedExpense: getExpenseDetails(expense)
      }
    });

    return res.status(200).json({
      success: true,
      message: "Expense updated successfully",
      expense: formatExpense(expense)
    });
  } catch (error) {
    logger.error("Update Expense Error:", {
      error: error.message
    });

    return res.status(500).json({
      success: false,
      message: "Server error while updating expense"
    });
  }
};

// DELETE EXPENSE
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      createdBy: req.userId
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    const deletedExpense = getExpenseDetails(expense);
    const expenseId = expense._id;
    const groupId = expense.group;

    await Expense.deleteOne({
      _id: expenseId,
      createdBy: req.userId
    });

    await safelyRecordAudit({
      action: "EXPENSE_DELETED",
      userId: req.userId,
      expenseId,
      groupId,
      details: {
        deletedExpense
      }
    });

    return res.status(200).json({
      success: true,
      message: "Expense deleted successfully"
    });
  } catch (error) {
    logger.error("Delete Expense Error:", {
      error: error.message
    });

    return res.status(500).json({
      success: false,
      message: "Server error while deleting expense"
    });
  }
};
