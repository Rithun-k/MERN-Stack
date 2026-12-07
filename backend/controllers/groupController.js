
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");

// CREATE GROUP
exports.createGroup = async (req, res) => {
  try {
    const { name, description, members } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Group name is required"
      });
    }

    const group = await Group.create({
      name: name.trim(),
      description: description || "",
      members: members || [],
      createdBy: req.userId
    });

    res.status(201).json({
      success: true,
      message: "Group created successfully",
      group
    });

  } catch (error) {
    console.error("Create Group Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while creating group"
    });
  }
};

// GET MY GROUPS
exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      createdBy: req.userId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: groups.length,
      groups
    });

  } catch (error) {
    console.error("Get Groups Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching groups"
    });
  }
};

// DELETE GROUP AND ITS EXPENSES
exports.deleteGroup = async (req, res) => {
  try {
    // Find the group belonging to the logged-in user
    const group = await Group.findOne({
      _id: req.params.id,
      createdBy: req.userId
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found"
      });
    }

    // Delete all expenses belonging to this group
    await Expense.deleteMany({
      group: group._id,
      createdBy: req.userId
    });
    await Settlement.deleteMany({
  group: group._id,
  createdBy: req.userId
});

    // Delete the group
    await Group.findOneAndDelete({
      _id: group._id,
      createdBy: req.userId
    });

    res.status(200).json({
      success: true,
      message: "Group and its expenses deleted successfully"
    });

  } catch (error) {
    console.error("Delete Group Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while deleting group"
    });
  }
};
