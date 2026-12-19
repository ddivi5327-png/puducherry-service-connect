
const express = require("express");

const {
  createService,
  getMyServices,
  updateService,
  toggleServiceVisibility,
  deleteService,
  restoreService,
  getDeletedServices,
  getPublicServices,
  getPublicServiceById,
  getRecentlyAddedServices,
  getServiceStatistics
} = require("../controllers/serviceController");

const { protect } = require("../middleware/authMiddleware");

const {
  requireCompleteProfile,
} = require("../middleware/profileCompletionMiddleware");

const router = express.Router();

// Get all public services
router.get("/", getPublicServices);

// Get six recently added public services
router.get("/featured", getRecentlyAddedServices);
router.get("/statistics", getServiceStatistics);
// Get all services belonging to the logged-in provider
router.get("/my-services", protect, getMyServices);

// Get deleted services belonging to the logged-in provider
router.get("/my-services/deleted", protect, getDeletedServices);

// Create a new service
router.post(
  "/",
  protect,
  requireCompleteProfile,
  createService
);

// Update an existing service
router.put("/:serviceId", protect, updateService);

// Hide or unhide a service
router.patch(
  "/:serviceId/visibility",
  protect,
  toggleServiceVisibility
);

// Soft delete a service
router.delete("/:serviceId", protect, deleteService);

// Restore a deleted service
router.patch("/:serviceId/restore", protect, restoreService);

// Get public service details by ID
router.get("/:serviceId", getPublicServiceById);

module.exports = router;
