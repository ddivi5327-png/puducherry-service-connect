
// const express = require("express");

// const {
//   submitReview,
//   updateReview,
//   deleteReview,
//   getReviews,
// } = require("../controllers/reviewController");

// const reviewRateLimit = require("../middleware/reviewRateLimit");

// const router = express.Router();

// // Submit review with IP-based rate limiting
// router.post("/", reviewRateLimit, submitReview);

// // Update review
// router.put("/:reviewId", updateReview);

// // Delete review
// router.delete("/:reviewId", deleteReview);

// // Get service or provider reviews
// router.get("/:targetType/:targetId", getReviews);

// module.exports = router;









const express = require("express");

const {
  submitReview,
  getReviews,
} = require("../controllers/reviewController");

const reviewRateLimit = require("../middleware/reviewRateLimit");

const router = express.Router();

// Submit review with IP-based rate limiting
router.post("/", reviewRateLimit, submitReview);

// Get service or provider reviews
router.get("/:targetType/:targetId", getReviews);

module.exports = router;
