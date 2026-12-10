
const logger = require("../config/logger");

const Settlement = require("../models/Settlement");
const Group = require("../models/Group");
const auditLogger = require("../config/auditLogger");

// GET MY SETTLEMENTS
exports.getMySettlements = async (req, res) => {
  try {
    const settlements = await Settlement.find({
      createdBy: req.userId
    }).sort({ createdAt: -1 });

    const formattedSettlements = settlements.map((item) => ({
      id: item._id.toString(),
      groupId: item.group.toString(),
      groupName: item.groupName,
      from: item.from,
      to: item.to,
      amount: item.amount,
      date: item.date
    }));

    return res.status(200).json({
      success: true,
      count: formattedSettlements.length,
      settlements: formattedSettlements
    });

  } catch (error) {
    logger.error("Get Settlements Error:", {
      error: error.message
    });

    return res.status(500).json({
      success: false,
      message: "Server error while fetching settlements"
    });
  }
};

// CREATE SETTLEMENT - MARK PAYMENT AS PAID
exports.createSettlement = async (req, res) => {
  try {
    const {
      groupId,
      from,
      to,
      amount,
      date
    } = req.body;

    // Validate required fields and their types
    if (
      typeof groupId !== "string" ||
      !groupId.trim() ||
      typeof from !== "string" ||
      !from.trim() ||
      typeof to !== "string" ||
      !to.trim() ||
      amount === undefined ||
      amount === null ||
      amount === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all settlement details"
      });
    }

    const cleanFrom = from.trim();
    const cleanTo = to.trim();

    // Prevent same person as payer and receiver
    if (cleanFrom === cleanTo) {
      return res.status(400).json({
        success: false,
        message: "Payer and receiver cannot be the same person"
      });
    }

    // Validate settlement amount
    const paymentAmount = Number(amount);

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0 ||
      !Number.isSafeInteger(Math.round(paymentAmount * 100))
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid settlement amount"
      });
    }

    // Verify group belongs to logged-in user
    const group = await Group.findOne({
      _id: groupId,
      createdBy: req.userId
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found"
      });
    }

    // Verify both people belong to the group
    if (
      !group.members.includes(cleanFrom) ||
      !group.members.includes(cleanTo)
    ) {
      return res.status(400).json({
        success: false,
        message: "Both people must belong to this group"
      });
    }

    // Save settlement
    const settlement = await Settlement.create({
      group: group._id,
      groupName: group.name,
      from: cleanFrom,
      to: cleanTo,
      amount: Math.round(paymentAmount * 100) / 100,
      date: date || new Date().toISOString(),
      createdBy: req.userId
    });

    // Audit log
    auditLogger.info("Settlement recorded", {
      action: "SETTLEMENT_RECORDED",
      userId: req.userId,
      settlementId: settlement._id.toString(),
      groupId: group._id.toString()
    });

    return res.status(201).json({
      success: true,
      message: "Settlement recorded successfully",
      settlement: {
        id: settlement._id.toString(),
        groupId: settlement.group.toString(),
        groupName: settlement.groupName,
        from: settlement.from,
        to: settlement.to,
        amount: settlement.amount,
        date: settlement.date
      }
    });

  } catch (error) {
    logger.error("Create Settlement Error:", {
      error: error.message
    });

    return res.status(500).json({
      success: false,
      message: "Server error while recording settlement"
    });
  }
};
