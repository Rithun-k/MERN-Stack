
const logger = require("../config/logger");
const User = require("../models/User");
const OtpVerification = require("../models/OtpVerification");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendOtpEmail } = require("../utils/emailService");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const normalizeEmail = (email) => email.toLowerCase().trim();

const hashOtp = (otp) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(otp)
    .digest("hex");

const createOtp = () => crypto.randomInt(100000, 1000000).toString();

const OTP_EXPIRY = 5 * 60 * 1000;
const RESEND_COOLDOWN = 60 * 1000;
const MAX_ATTEMPTS = 5;

// Atomically verify and consume an OTP
const consumeOtpOnce = async (email, purpose, otp) => {
  const now = new Date();

  const existingOtp = await OtpVerification.findOne({
    email,
    purpose,
  });

  if (!existingOtp) {
    return { status: "NOT_FOUND" };
  }

  if (existingOtp.expiresAt <= now) {
    await OtpVerification.deleteOne({
      _id: existingOtp._id,
      expiresAt: { $lte: now },
    });

    return { status: "EXPIRED" };
  }

  if (existingOtp.attempts >= MAX_ATTEMPTS) {
    await OtpVerification.deleteOne({
      _id: existingOtp._id,
      attempts: { $gte: MAX_ATTEMPTS },
    });

    return { status: "MAX_ATTEMPTS" };
  }

  const submittedHash = hashOtp(otp);

  // Incorrect OTP: increment attempts atomically
  if (submittedHash !== existingOtp.otpHash) {
    const updatedOtp = await OtpVerification.findOneAndUpdate(
      {
        _id: existingOtp._id,
        expiresAt: { $gt: new Date() },
        attempts: { $lt: MAX_ATTEMPTS },
      },
      {
        $inc: { attempts: 1 },
      },
      {
        new: true,
      }
    );

    if (!updatedOtp) {
      return { status: "UNAVAILABLE" };
    }

    if (updatedOtp.attempts >= MAX_ATTEMPTS) {
      await OtpVerification.deleteOne({
        _id: updatedOtp._id,
        attempts: { $gte: MAX_ATTEMPTS },
      });

      return { status: "MAX_ATTEMPTS" };
    }

    return { status: "INCORRECT" };
  }

  // Correct OTP: only one request can delete and receive it
  const verification = await OtpVerification.findOneAndDelete({
    _id: existingOtp._id,
    otpHash: submittedHash,
    expiresAt: { $gt: new Date() },
    attempts: { $lt: MAX_ATTEMPTS },
  });

  if (!verification) {
    return { status: "UNAVAILABLE" };
  }

  return {
    status: "SUCCESS",
    verification,
  };
};

// Send signup OTP
exports.sendSignupOtp = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
    }

    const normalizedEmail = normalizeEmail(email);

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered. Please login.",
      });
    }

    const existingOtp = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose: "signup",
    });

    if (
      existingOtp &&
      Date.now() - existingOtp.lastSentAt.getTime() < RESEND_COOLDOWN
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait 60 seconds before requesting another OTP.",
      });
    }

    const otp = createOtp();
    const passwordHash = await bcrypt.hash(password, 10);

    await OtpVerification.findOneAndUpdate(
      {
        email: normalizedEmail,
        purpose: "signup",
      },
      {
        email: normalizedEmail,
        purpose: "signup",
        name: name.trim(),
        passwordHash,
        otpHash: hashOtp(otp),
        expiresAt: new Date(Date.now() + OTP_EXPIRY),
        attempts: 0,
        lastSentAt: new Date(),
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    await sendOtpEmail(normalizedEmail, otp, "signup");

    return res.status(200).json({
      success: true,
      message: "Verification OTP sent to your email.",
    });

  } catch (error) {
    logger.error("Signup OTP Error:", {
      error: error.message,
    });

    return res.status(500).json({
      success: false,
      message: "Unable to send OTP. Please try again.",
    });
  }
};

// Verify signup OTP and create account
exports.verifySignupOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      otp === undefined ||
      otp === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = normalizeEmail(email);
    const cleanOtp = String(otp).trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP. Please try again.",
      });
    }

    const result = await consumeOtpOnce(
      normalizedEmail,
      "signup",
      cleanOtp
    );

    if (result.status !== "SUCCESS") {
      const messages = {
        NOT_FOUND: [400, "OTP not found. Please request a new OTP."],
        EXPIRED: [400, "OTP expired. Please request a new one."],
        MAX_ATTEMPTS: [
          429,
          "Too many incorrect attempts. Please request a new OTP.",
        ],
        INCORRECT: [400, "Incorrect OTP. Please try again."],
        UNAVAILABLE: [
          400,
          "OTP has already been used or is no longer valid.",
        ],
      };

      const [statusCode, message] =
        messages[result.status] || messages.UNAVAILABLE;

      return res.status(statusCode).json({
        success: false,
        message,
      });
    }

    const verification = result.verification;

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered. Please login.",
      });
    }

    const user = await User.create({
      name: verification.name,
      email: normalizedEmail,
      password: verification.passwordHash,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Email verified and account created successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {
    logger.error("Signup Verification Error:", {
      error: error.message,
    });

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered. Please login.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during email verification",
    });
  }
};

// Send forgot-password OTP
exports.sendPasswordResetOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const normalizedEmail = normalizeEmail(email);

    const user = await User.findOne({
      email: normalizedEmail,
    });

    const genericMessage =
      "If an account exists with this email, a password reset OTP has been sent.";

    if (!user) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    const existingOtp = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose: "reset",
    });

    if (
      existingOtp &&
      Date.now() - existingOtp.lastSentAt.getTime() < RESEND_COOLDOWN
    ) {
      return res.status(429).json({
        success: false,
        message: "Please wait 60 seconds before requesting another OTP.",
      });
    }

    const otp = createOtp();

    await OtpVerification.findOneAndUpdate(
      {
        email: normalizedEmail,
        purpose: "reset",
      },
      {
        email: normalizedEmail,
        purpose: "reset",
        otpHash: hashOtp(otp),
        expiresAt: new Date(Date.now() + OTP_EXPIRY),
        attempts: 0,
        lastSentAt: new Date(),
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    await sendOtpEmail(normalizedEmail, otp, "reset");

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });

  } catch (error) {
    logger.error("Password Reset OTP Error:", {
      error: error.message,
    });

    return res.status(500).json({
      success: false,
      message: "Unable to process your request. Please try again.",
    });
  }
};

// Verify reset OTP and update password
exports.resetPasswordWithOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      otp === undefined ||
      otp === null ||
      typeof newPassword !== "string" ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
    }

    const normalizedEmail = normalizeEmail(email);
    const cleanOtp = String(otp).trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP. Please try again.",
      });
    }

    const result = await consumeOtpOnce(
      normalizedEmail,
      "reset",
      cleanOtp
    );

    if (result.status !== "SUCCESS") {
      const messages = {
        NOT_FOUND: [400, "OTP not found. Please request a new OTP."],
        EXPIRED: [400, "OTP expired. Please request a new one."],
        MAX_ATTEMPTS: [
          429,
          "Too many incorrect attempts. Please request a new OTP.",
        ],
        INCORRECT: [400, "Incorrect OTP. Please try again."],
        UNAVAILABLE: [
          400,
          "OTP has already been used or is no longer valid.",
        ],
      };

      const [statusCode, message] =
        messages[result.status] || messages.UNAVAILABLE;

      return res.status(statusCode).json({
        success: false,
        message,
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Unable to reset password. Please try again.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordChangedAt = new Date();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login.",
    });

  } catch (error) {
    logger.error("Password Reset Error:", {
      error: error.message,
    });

    return res.status(500).json({
      success: false,
      message: "Server error while resetting password",
    });
  }
};

// Login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password",
      });
    }

    const user = await User.findOne({
      email: normalizeEmail(email),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {
    logger.error("Login Error:", {
      error: error.message,
    });

    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

// Get logged-in user
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    logger.error("Get User Error:", {
      error: error.message,
    });

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
