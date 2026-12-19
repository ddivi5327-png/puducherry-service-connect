
const express = require("express");

const {
  getActiveAreas,
} = require("../controllers/areaController");

const router = express.Router();

// Get all active service areas
router.get("/", getActiveAreas);

module.exports = router;
