
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getMyAuditHistory
} = require("../controllers/auditController");

router.get("/", protect, getMyAuditHistory);

module.exports = router;
