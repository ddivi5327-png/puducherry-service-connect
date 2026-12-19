
const express = require("express");

const { protect } = require("../middleware/authMiddleware");

const {
  uploadServiceImages,
} = require("../middleware/uploadMiddleware");

const {
  uploadServiceImages: saveServiceImages,
  deleteServiceImage,
  getServiceImages,
    setMainServiceImage,
} = require("../controllers/uploadController");

const router = express.Router();

// Get images belonging to a service
router.get(
  "/:serviceId/service-images",
  protect,
  getServiceImages
);

// Upload and attach service images
router.post(
  "/:serviceId/service-images",
  protect,
  uploadServiceImages,
  saveServiceImages
);

// Delete a service image
router.delete(
  "/:serviceId/service-images/:imageId",
  protect,
  deleteServiceImage
);
router.patch(
  "/:serviceId/service-images/:imageId/main",
  protect,
  setMainServiceImage
);
module.exports = router;
