
const express = require("express");

const {
  getActiveCategories,
} = require("../controllers/categoryController");

const router = express.Router();

// Get all active categories
router.get("/", getActiveCategories);

module.exports = router;
