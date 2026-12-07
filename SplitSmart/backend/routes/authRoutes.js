const express = require("express");
const router = express.Router();

const {
  sendSignupOtp,
  verifySignupOtp,
  sendPasswordResetOtp,
  resetPasswordWithOtp,
  loginUser,
  getMe,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Signup OTP
router.post("/signup/send-otp", sendSignupOtp);
router.post("/signup/verify-otp", verifySignupOtp);

// Forgot password OTP
router.post("/forgot-password/send-otp", sendPasswordResetOtp);
router.post("/forgot-password/reset", resetPasswordWithOtp);

// Login and user profile
router.post("/login", loginUser);
router.get("/me", protect, getMe);

module.exports = router;
