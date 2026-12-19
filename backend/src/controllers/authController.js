
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Provider = require("../models/provider");

// Validate email format
const isValidEmail = (email) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
};

// Generate JWT token
const generateToken = (provider) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from environment variables.");
  }

  return jwt.sign(
    {
      id: provider._id,
      tokenVersion: provider.tokenVersion || 0,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Provider Registration
const registerProvider = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid name, email, phone and password.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password cannot exceed 128 characters.",
      });
    }

    const existingProvider = await Provider.findOne({
      $or: [{ email: cleanEmail }, { phone: cleanPhone }],
    });

    if (existingProvider) {
      return res.status(409).json({
        success: false,
        message:
          existingProvider.email === cleanEmail
            ? "Email is already registered."
            : "Phone number is already registered.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const provider = await Provider.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash,
      tokenVersion: 0,
    });

    const token = generateToken(provider);

    return res.status(201).json({
      success: true,
      message: "Provider registered successfully.",
      token,
      provider: {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        phone: provider.phone,
        accountStatus: provider.accountStatus,
      },
    });
  } catch (error) {
    console.error("Provider registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to register provider.",
    });
  }
};

// Provider Login
const loginProvider = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid email and password.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const provider = await Provider.findOne({
      email: cleanEmail,
    }).select("+passwordHash");

    if (!provider) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (provider.accountStatus !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is disabled.",
      });
    }

    if (
      provider.loginLockedUntil &&
      provider.loginLockedUntil > new Date()
    ) {
      return res.status(423).json({
        success: false,
        message: "Too many incorrect attempts. Try again after 15 minutes.",
      });
    }

    if (
      provider.loginLockedUntil &&
      provider.loginLockedUntil <= new Date()
    ) {
      provider.failedLoginAttempts = 0;
      provider.loginLockedUntil = null;
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      provider.passwordHash
    );

    if (!isPasswordCorrect) {
      provider.failedLoginAttempts =
        (provider.failedLoginAttempts || 0) + 1;

      if (provider.failedLoginAttempts >= 5) {
        provider.loginLockedUntil = new Date(
          Date.now() + 15 * 60 * 1000
        );
      }

      await provider.save();

      if (provider.loginLockedUntil) {
        return res.status(423).json({
          success: false,
          message: "Too many incorrect attempts. Try again after 15 minutes.",
        });
      }

      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
        remainingAttempts: 5 - provider.failedLoginAttempts,
      });
    }

    provider.failedLoginAttempts = 0;
    provider.loginLockedUntil = null;

    await provider.save();

    const token = generateToken(provider);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      provider: {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        phone: provider.phone,
        accountStatus: provider.accountStatus,
      },
    });
  } catch (error) {
    console.error("Provider login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login provider.",
    });
  }
};

// Request Password Reset
const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      !isValidEmail(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const provider = await Provider.findOne({
      email: cleanEmail,
      accountStatus: "Active",
    });

    const genericResponse = {
      success: true,
      message:
        "If an active account exists, password reset instructions will be sent.",
    };

    if (!provider) {
      return res.status(200).json(genericResponse);
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    provider.passwordResetTokenHash = resetTokenHash;
    provider.passwordResetExpiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await provider.save();

    // Email delivery will be integrated later.
    // Never return the reset token in the API response.

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error("Password reset request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};

// Reset Password - Atomic Token Consumption
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide a valid reset token and a password containing between 8 and 128 characters.",
      });
    }

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Hash the new password before consuming the reset token.
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Atomically verify and consume the reset token.
    // Only one concurrent request can successfully match this condition.
    const result = await Provider.updateOne(
      {
        passwordResetTokenHash: resetTokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
        accountStatus: "Active",
      },
      {
        $set: {
          passwordHash,
          passwordResetTokenHash: null,
          passwordResetExpiresAt: null,
          failedLoginAttempts: 0,
          loginLockedUntil: null,
        },
        $inc: {
          tokenVersion: 1,
        },
      },
      {
        runValidators: true,
      }
    );

    if (result.modifiedCount !== 1) {
      return res.status(400).json({
        success: false,
        message: "Password reset token is invalid or expired.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Password has been reset successfully. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Password reset error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};

module.exports = {
  registerProvider,
  loginProvider,
  requestPasswordReset,
  resetPassword,
};
