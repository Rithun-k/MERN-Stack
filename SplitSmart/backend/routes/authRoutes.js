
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

const {
  signupOtpLimiter,
  signupVerifyLimiter,
  resetOtpLimiter,
  resetVerifyLimiter,
  loginLimiter,
} = require("../middleware/rateLimitMiddleware");

// Signup OTP
router.post(
  "/signup/send-otp",
  signupOtpLimiter,
  sendSignupOtp
);

router.post(
  "/signup/verify-otp",
  signupVerifyLimiter,
  verifySignupOtp
);

// Forgot password OTP
router.post(
  "/forgot-password/send-otp",
  resetOtpLimiter,
  sendPasswordResetOtp
);

router.post(
  "/forgot-password/reset",
  resetVerifyLimiter,
  resetPasswordWithOtp
);

// Login and user profile
router.post(
  "/login",
  loginLimiter,
  loginUser
);

router.get("/me", protect, getMe);

module.exports = router;
