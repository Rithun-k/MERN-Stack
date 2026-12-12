
const logger = require("../config/logger");
const AuditLog = require("../models/AuditLog");

// GET MY AUDIT HISTORY
exports.getMyAuditHistory = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const skip = (page - 1) * limit;

    const [auditLogs, total] = await Promise.all([
      AuditLog.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      AuditLog.countDocuments({ userId: req.userId })
    ]);

    res.status(200).json({
      success: true,
      count: auditLogs.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      auditLogs
    });
  } catch (error) {
    logger.error("Get Audit History Error:", {
      error: error.message
    });

    res.status(500).json({
      success: false,
      message: "Server error while fetching audit history"
    });
  }
};
