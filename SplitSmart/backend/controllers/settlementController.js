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

    res.status(200).json({
      success: true,
      count: formattedSettlements.length,
      settlements: formattedSettlements
    });

  } catch (error) {
    logger.error("Get Settlements Error:", { error: error.message });

    res.status(500).json({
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

    if (!groupId || !from || !to || !amount) {
      return res.status(400).json({
        success: false,
        message: "Please provide all settlement details"
      });
    }

    if (from.trim() === to.trim()) {
      return res.status(400).json({
        success: false,
        message: "Payer and receiver cannot be the same person"
      });
    }

    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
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
      !group.members.includes(from.trim()) ||
      !group.members.includes(to.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Both people must belong to this group"
      });
    }

    const settlement = await Settlement.create({
      group: group._id,
      groupName: group.name,
      from: from.trim(),
      to: to.trim(),
      amount: Math.round(paymentAmount * 100) / 100,
      date: date || new Date().toISOString(),
      createdBy: req.userId
    });

    auditLogger.info("Settlement recorded", {
      action: "SETTLEMENT_RECORDED",
      userId: req.userId,
      settlementId: settlement._id.toString(),
      groupId: group._id.toString()
    });

    res.status(201).json({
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
    logger.error("Create Settlement Error:", { error: error.message });

    res.status(500).json({
      success: false,
      message: "Server error while recording settlement"
    });
  }
};
