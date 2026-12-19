

const Category = require("../models/Category");

// Get all active categories
const getActiveCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .select("name slug description icon displayOrder")
      .sort({ displayOrder: 1, name: 1 });

    return res.status(200).json({
      success: true,
      total: categories.length,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActiveCategories,
};
