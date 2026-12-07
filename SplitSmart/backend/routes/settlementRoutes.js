
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getMySettlements,
  createSettlement
} = require("../controllers/settlementController");

router.get("/", protect, getMySettlements);
router.post("/", protect, createSettlement);

module.exports = router;
