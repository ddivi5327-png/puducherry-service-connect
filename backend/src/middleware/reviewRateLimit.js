
const { rateLimit } = require("express-rate-limit");

const reviewRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  // Disable rate limiting during automated Jest tests.
  // Rate limiting remains active in development and production.
  skip: () => process.env.NODE_ENV === "test",

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message:
        "Too many review submissions. Please try again after 15 minutes.",
    });
  },
});

module.exports = reviewRateLimit;
