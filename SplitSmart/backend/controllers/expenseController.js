
const Expense = require("../models/Expense");
const Group = require("../models/Group");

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

    res.status(200).json({
      success: true,
      count: expenses.length,
      expenses: expenses.map(formatExpense)
    });
  } catch (error) {
    console.error("Get Expenses Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching expenses"
    });
  }
};

// CREATE EXPENSE
exports.createExpense = async (req, res) => {
  try {
    const {
      title,
      amount,
      category,
      groupId,
      paidBy,
      participants,
      splitType,
      shares,
      date
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Expense name is required"
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid expense amount"
      });
    }

    if (
      !groupId ||
      !paidBy ||
      !Array.isArray(participants) ||
      participants.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Group, payer and participants are required"
      });
    }

    if (!participants.includes(paidBy)) {
      return res.status(400).json({
        success: false,
        message: "Payer must be included in participants"
      });
    }

    const group = await getOwnedGroup(groupId, req.userId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found"
      });
    }

    const validMembers = participants.every((name) =>
      group.members.includes(name)
    );

    if (!validMembers || !group.members.includes(paidBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid group members"
      });
    }

    const expense = await Expense.create({
      title: title.trim(),
      amount: Math.round(Number(amount) * 100) / 100,
      category: category || "Food",
      group: group._id,
      groupName: group.name,
      paidBy,
      participants,
      splitType: splitType || "equal",
      shares: shares || {},
      date,
      createdBy: req.userId
    });

    res.status(201).json({
      success: true,
      message: "Expense created successfully",
      expense: formatExpense(expense)
    });
  } catch (error) {
    console.error("Create Expense Error:", error);

    res.status(500).json({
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

    const {
      title,
      amount,
      category,
      groupId,
      paidBy,
      participants,
      splitType,
      shares,
      date
    } = req.body;

    if (
      !title?.trim() ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !groupId ||
      !paidBy ||
      !Array.isArray(participants) ||
      participants.length === 0 ||
      !participants.includes(paidBy)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense details"
      });
    }

    const group = await getOwnedGroup(groupId, req.userId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found"
      });
    }

    const validMembers = participants.every((name) =>
      group.members.includes(name)
    );

    if (!validMembers || !group.members.includes(paidBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid group members"
      });
    }

    expense.title = title.trim();
    expense.amount = Math.round(Number(amount) * 100) / 100;
    expense.category = category || "Food";
    expense.group = group._id;
    expense.groupName = group.name;
    expense.paidBy = paidBy;
    expense.participants = participants;
    expense.splitType = splitType || "equal";
    expense.shares = shares || {};
    expense.date = date;

    await expense.save();

    res.status(200).json({
      success: true,
      message: "Expense updated successfully",
      expense: formatExpense(expense)
    });
  } catch (error) {
    console.error("Update Expense Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while updating expense"
    });
  }
};

// DELETE EXPENSE
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.userId
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully"
    });
  } catch (error) {
    console.error("Delete Expense Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while deleting expense"
    });
  }
};
