const logger = require("../config/logger");

const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");
const auditLogger = require("../config/auditLogger");
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
const existingGroup = await Group.findOne({
  createdBy: req.userId,
  name: {
    $regex: `^${escapeRegex(name.trim())}$`,
    $options: "i"
  }
});

if (existingGroup) {
  return res.status(409).json({
    success: false,
    message: `You already have a group named "${existingGroup.name}". Please choose another name.`
  });
}
    const group = await Group.create({
      name: name.trim(),
      description: description || "",
      members: members || [],
      createdBy: req.userId
    });

    // Record successful group creation
    auditLogger.info("Group created", {
      action: "GROUP_CREATED",
      userId: req.userId,
      groupId: group._id.toString(),
      groupName: group.name
    });

    res.status(201).json({
      success: true,
      message: "Group created successfully",
      group
    });

  } catch (error) {
    logger.error("Create Group Error:", { error: error.message });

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
    logger.error("Get Groups Error:", { error: error.message });

    res.status(500).json({
      success: false,
      message: "Server error while fetching groups"
    });
  }
};

// DELETE GROUP AND ITS EXPENSES
exports.deleteGroup = async (req, res) => {
  try {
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

    await Expense.deleteMany({
      group: group._id,
      createdBy: req.userId
    });

    await Settlement.deleteMany({
      group: group._id,
      createdBy: req.userId
    });

    await Group.findOneAndDelete({
      _id: group._id,
      createdBy: req.userId
    });

    // Record successful group deletion
    auditLogger.info("Group deleted", {
      action: "GROUP_DELETED",
      userId: req.userId,
      groupId: group._id.toString(),
      groupName: group.name
    });

    res.status(200).json({
      success: true,
      message: "Group and its expenses deleted successfully"
    });

  } catch (error) {
    logger.error("Delete Group Error:", { error: error.message });

    res.status(500).json({
      success: false,
      message: "Server error while deleting group"
    });
  }
};
