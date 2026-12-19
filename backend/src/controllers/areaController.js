
const Area = require("../models/Area");

// Get all active service areas
const getActiveAreas = async (req, res, next) => {
  try {
    const areas = await Area.find({ isActive: true })
      .select("name slug displayOrder")
      .sort({ displayOrder: 1, name: 1 });

    return res.status(200).json({
      success: true,
      total: areas.length,
      areas,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActiveAreas,
};
