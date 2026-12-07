
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createGroup,
  getMyGroups,
  deleteGroup
} = require("../controllers/groupController");

router.post("/", protect, createGroup);

router.get("/", protect, getMyGroups);

router.delete("/:id", protect, deleteGroup);

module.exports = router;
