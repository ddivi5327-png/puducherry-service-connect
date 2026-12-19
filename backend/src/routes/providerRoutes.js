const express = require("express");

const {
  getMyProfile,
  updateMyProfile,
  getPublicProviderById,
  getPopularProviders,
  getHighestRatedProviders,
} = require("../controllers/providerController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Logged-in provider profile
router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateMyProfile);

// Public provider lists
router.get("/popular", getPopularProviders);
router.get("/highest-rated", getHighestRatedProviders);

// Public provider details (keep this last)
router.get("/:providerId", getPublicProviderById);

module.exports = router;