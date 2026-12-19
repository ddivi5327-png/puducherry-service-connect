
const jwt = require("jsonwebtoken");
const Provider = require("../models/provider");

// Protect routes using JWT authentication
const protect = async (req, res, next) => {
  try {
    // Check JWT secret
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing.");
      return res.status(500).json({
        success: false,
        message: "Authentication service is not configured.",
      });
    }

    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login.",
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token || token.split(/\s+/).length !== 1) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing or invalid.",
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      !decoded.id ||
      !Number.isInteger(decoded.tokenVersion)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    // Find provider
    const provider = await Provider.findById(decoded.id);

    if (!provider) {
      return res.status(401).json({
        success: false,
        message: "Provider account not found.",
      });
    }

    // Check account status
    if (provider.accountStatus !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is disabled.",
      });
    }

    // Check token version
    if (decoded.tokenVersion !== (provider.tokenVersion || 0)) {
      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please login again.",
      });
    }

    // Attach provider details to request
    req.provider = provider;

    return next();
  } catch (error) {
    if (error.name !== "JsonWebTokenError" &&
        error.name !== "TokenExpiredError" &&
        error.name !== "NotBeforeError") {
      console.error("Authentication middleware error:", error.message);
    }

    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};

module.exports = { protect };
