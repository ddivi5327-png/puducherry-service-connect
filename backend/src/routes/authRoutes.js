
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
  registerProvider,
  loginProvider,
  requestPasswordReset,
  resetPassword,
} = require("../controllers/authController");

const router = express.Router();

// Login rate limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  // Disable rate limiting during automated tests only
  skip: () => process.env.NODE_ENV === "test",

  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

// Forgot password rate limiter
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  // Disable rate limiting during automated tests only
  skip: () => process.env.NODE_ENV === "test",

  message: {
    success: false,
    message:
      "Too many password reset requests. Please try again after 15 minutes.",
  },
});

// Provider registration
router.post("/register", registerProvider);

// Provider login
router.post("/login", loginLimiter, loginProvider);

// Request password reset
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  requestPasswordReset
);

// Reset password using token
router.post("/reset-password", resetPassword);

module.exports = router;
