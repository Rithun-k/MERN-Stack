
const rateLimit = require("express-rate-limit");

const createLimiter = (windowMs, limit, message) => {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
    handler: (req, res) => {
      return res.status(429).json({
        success: false,
        message,
      });
    },
  });
};

// Signup OTP: maximum 3 requests per 15 minutes
exports.signupOtpLimiter = createLimiter(
  15 * 60 * 1000,
  3,
  "Too many signup OTP requests. Please try again later."
);

// Signup verification: maximum 10 requests per 15 minutes
exports.signupVerifyLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  "Too many OTP verification attempts. Please try again later."
);

// Password reset OTP: maximum 3 requests per 15 minutes
exports.resetOtpLimiter = createLimiter(
  15 * 60 * 1000,
  3,
  "Too many password reset requests. Please try again later."
);

// Password reset verification: maximum 5 requests per 15 minutes
exports.resetVerifyLimiter = createLimiter(
  15 * 60 * 1000,
  5,
  "Too many password reset attempts. Please try again later."
);

// Login: maximum 10 requests per 15 minutes
exports.loginLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  "Too many login attempts. Please try again after 15 minutes."
);
