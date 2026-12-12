
const AuditLog = require("../models/AuditLog");
const logger = require("../config/auditLogger");

exports.recordAudit = async ({
  action,
  userId,
  expenseId = null,
  groupId = null,
  details = {}
}) => {
  try {
    const record = await AuditLog.create({
      action,
      userId,
      expenseId,
      groupId,
      details
    });

    logger.info("AUDIT_EVENT", {
      action,
      userId: userId.toString(),
      auditId: record._id.toString()
    });

    return record;
  } catch (error) {
    logger.error("AUDIT_RECORD_ERROR", {
      action,
      message: error.message
    });

    throw error;
  }
};
