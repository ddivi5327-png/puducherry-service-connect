
const Service = require("../models/Service");
const Category = require("../models/Category");
const mongoose = require("mongoose");
const Review = require("../models/Review");
// Add a new service
const createService = async (req, res, next) => {
  try {
    const {
      serviceName,
      category,
      description,
      pricingDetails,
      price,
      coverageType,
      serviceAreas,
    } = req.body;

    if (
      !serviceName ||
      !category ||
      !description ||
      !pricingDetails ||
      !coverageType
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required service details.",
      });
    }

    if (description.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Service description cannot exceed 1000 characters.",
      });
    }

    const validCoverageTypes = [
      "All Puducherry",
      "Selected Areas",
    ];

    if (!validCoverageTypes.includes(coverageType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service coverage type.",
      });
    }

    const selectedAreas = Array.isArray(serviceAreas)
      ? serviceAreas
      : [];

    if (
      coverageType === "Selected Areas" &&
      selectedAreas.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one service area.",
      });
    }

    if (
      coverageType === "All Puducherry" &&
      selectedAreas.length > 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Do not select individual areas for All Puducherry coverage.",
      });
    }

    const categoryExists = await Category.findOne({
      _id: category,
      isActive: true,
    });

    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid service category.",
      });
    }

    let servicePrice = null;

    if (price !== undefined && price !== null && price !== "") {
      servicePrice = Number(price);

      if (!Number.isFinite(servicePrice) || servicePrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid service price.",
        });
      }
    }

    const service = await Service.create({
      provider: req.provider._id,
      serviceName: serviceName.trim(),
      category,
      description: description.trim(),
      pricingDetails: pricingDetails.trim(),
      price: servicePrice,
      coverageType,
      serviceAreas: selectedAreas,
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully.",
      service,
    });
  } catch (error) {
    next(error);
  }
};

const getMyServices = async (req, res, next) => {
  try {
    const services = await Service.find({
      provider: req.provider._id,
      isDeleted: false,
    })
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Provider services retrieved successfully.",
      totalServices: services.length,
      services,
    });
  } catch (error) {
    next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findOne({
      _id: serviceId,
      provider: req.provider._id,
      isDeleted: false,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    const {
      serviceName,
      category,
      description,
      pricingDetails,
      price,
      coverageType,
      serviceAreas,
    } = req.body;

    if (serviceName !== undefined) {
      if (!serviceName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Service name cannot be empty.",
        });
      }
      service.serviceName = serviceName.trim();
    }

    if (category !== undefined) {
      const categoryExists = await Category.findOne({
        _id: category,
        isActive: true,
      });

      if (!categoryExists) {
        return res.status(400).json({
          success: false,
          message: "Invalid service category.",
        });
      }

      service.category = category;
    }

    if (description !== undefined) {
      if (!description.trim() || description.trim().length > 1000) {
        return res.status(400).json({
          success: false,
          message: "Description must contain 1 to 1000 characters.",
        });
      }
      service.description = description.trim();
    }

    if (pricingDetails !== undefined) {
      if (!pricingDetails.trim()) {
        return res.status(400).json({
          success: false,
          message: "Pricing details cannot be empty.",
        });
      }
      service.pricingDetails = pricingDetails.trim();
    }

    if (price !== undefined) {
      if (price === null || price === "") {
        service.price = null;
      } else {
        const numericPrice = Number(price);

        if (!Number.isFinite(numericPrice) || numericPrice < 0) {
          return res.status(400).json({
            success: false,
            message: "Please provide a valid service price.",
          });
        }

        service.price = numericPrice;
      }
    }

    const newCoverageType =
      coverageType !== undefined
        ? coverageType
        : service.coverageType;

    const newServiceAreas =
      serviceAreas !== undefined
        ? serviceAreas
        : service.serviceAreas;

    if (!["All Puducherry", "Selected Areas"].includes(newCoverageType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service coverage type.",
      });
    }

    if (!Array.isArray(newServiceAreas)) {
      return res.status(400).json({
        success: false,
        message: "Service areas must be an array.",
      });
    }

    if (
      newCoverageType === "Selected Areas" &&
      newServiceAreas.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Select at least one service area.",
      });
    }

    if (
      newCoverageType === "All Puducherry" &&
      newServiceAreas.length > 0
    ) {
      return res.status(400).json({
        success: false,
        message: "All Puducherry coverage cannot include selected areas.",
      });
    }

    service.coverageType = newCoverageType;
    service.serviceAreas = newServiceAreas;

    await service.save();

    return res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      service,
    });
  } catch (error) {
    next(error);
  }
};

const toggleServiceVisibility = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findOne({
      _id: serviceId,
      provider: req.provider._id,
      isDeleted: false,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    service.visibility =
      service.visibility === "Visible" ? "Hidden" : "Visible";

    await service.save();

    return res.status(200).json({
      success: true,
      message: `Service is now ${service.visibility}.`,
      service,
    });
  } catch (error) {
    next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findOne({
      _id: serviceId,
      provider: req.provider._id,
      isDeleted: false,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    service.isDeleted = true;
    service.deletedAt = new Date();
    service.visibility = "Hidden";

    await service.save();

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully.",
      service,
    });
  } catch (error) {
    next(error);
  }
};

const restoreService = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findOne({
      _id: serviceId,
      provider: req.provider._id,
      isDeleted: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Deleted service not found.",
      });
    }

    service.isDeleted = false;
    service.deletedAt = null;
    service.visibility = "Hidden";

    await service.save();

    return res.status(200).json({
      success: true,
      message: "Service restored successfully. You can make it visible when ready.",
      service,
    });
  } catch (error) {
    next(error);
  }
};

const getDeletedServices = async (req, res, next) => {
  try {
    const services = await Service.find({
      provider: req.provider._id,
      isDeleted: true,
    })
      .populate("category", "name slug")
      .sort({ deletedAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Deleted services retrieved successfully.",
      totalServices: services.length,
      services,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicServices = async (req, res, next) => {
  try {
    const {
      search,
      category,
      area,
      minPrice,
      maxPrice,
      sort = "newest",
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {
      visibility: "Visible",
      isDeleted: false,
    };

    // Search by service name
    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.serviceName = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    // Filter by category
    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID.",
        });
      }

      filter.category = new mongoose.Types.ObjectId(category);
    }

    // Filter by service area
    if (area && area.trim()) {
      filter.$or = [
        { coverageType: "All Puducherry" },
        {
          coverageType: "Selected Areas",
          serviceAreas: area.trim(),
        },
      ];
    }

    // Validate price filters
    let minimumPrice;
    let maximumPrice;

    if (minPrice !== undefined) {
      minimumPrice = Number(minPrice);

      if (!Number.isFinite(minimumPrice) || minimumPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid minimum price.",
        });
      }
    }

    if (maxPrice !== undefined) {
      maximumPrice = Number(maxPrice);

      if (!Number.isFinite(maximumPrice) || maximumPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid maximum price.",
        });
      }
    }

    if (
      minimumPrice !== undefined &&
      maximumPrice !== undefined &&
      minimumPrice > maximumPrice
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum price cannot exceed maximum price.",
      });
    }

    if (
      minimumPrice !== undefined ||
      maximumPrice !== undefined
    ) {
      filter.price = {};

      if (minimumPrice !== undefined) {
        filter.price.$gte = minimumPrice;
      }

      if (maximumPrice !== undefined) {
        filter.price.$lte = maximumPrice;
      }
    }

    // Sorting options
    const sortOptions = {
      newest: { createdAt: -1 },
      "price-low": { price: 1, createdAt: -1 },
      "price-high": { price: -1, createdAt: -1 },
      "most-reviewed": {
        totalReviews: -1,
        averageRating: -1,
        createdAt: -1,
      },
      "highest-rated": {
        averageRating: -1,
        totalReviews: -1,
        createdAt: -1,
      },
    };

    if (!sortOptions[sort]) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting option.",
      });
    }

    // Validate pagination
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values.",
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    // Aggregate services and calculate review summaries
    const pipeline = [
      {
        $match: filter,
      },
      {
        $lookup: {
          from: Review.collection.name,
          let: { serviceId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$targetId", "$$serviceId"] },
                    { $eq: ["$targetType", "Service"] },
                    { $eq: ["$isDeleted", false] },
                  ],
                },
              },
            },
            {
              $group: {
                _id: null,
                totalReviews: { $sum: 1 },
                averageRating: { $avg: "$rating" },
              },
            },
          ],
          as: "reviewStats",
        },
      },
      {
        $addFields: {
          totalReviews: {
            $ifNull: [
              {
                $arrayElemAt: [
                  "$reviewStats.totalReviews",
                  0,
                ],
              },
              0,
            ],
          },
          averageRating: {
            $round: [
              {
                $ifNull: [
                  {
                    $arrayElemAt: [
                      "$reviewStats.averageRating",
                      0,
                    ],
                  },
                  0,
                ],
              },
              1,
            ],
          },
        },
      },
      {
        $project: {
          reviewStats: 0,
        },
      },
      {
        $sort: sortOptions[sort],
      },
      {
        $skip: skip,
      },
      {
        $limit: limitNumber,
      },
    ];

    const [services, totalServices] = await Promise.all([
      Service.aggregate(pipeline),
      Service.countDocuments(filter),
    ]);

    // Populate category and provider details
    await Service.populate(services, [
      {
        path: "category",
        select: "name slug",
      },
      {
        path: "provider",
        select:
          "name profileImage experience workingDays workingHours availabilityStatus",
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Public services retrieved successfully.",
      services,
      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalServices,
        totalPages: Math.ceil(totalServices / limitNumber),
      },
    });
  } catch (error) {
    next(error);
  }
};

// const getPublicServices = async (req, res, next) => {
//   try {
//     const {
//       search,
//       category,
//       area,
//       minPrice,
//       maxPrice,
//       sort = "newest",
//       page = 1,
//       limit = 12,
//     } = req.query;

//     const filter = {
//       visibility: "Visible",
//       isDeleted: false,
//     };

//     // Search by service name
//     if (search && search.trim()) {
//       const escapedSearch = search.trim().replace(
//         /[.*+?^${}()|[\]\\]/g,
//         "\\$&"
//       );

//       filter.serviceName = {
//         $regex: escapedSearch,
//         $options: "i",
//       };
//     }

//     // Filter by category
//     if (category) {
//       if (!mongoose.Types.ObjectId.isValid(category)) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid category ID.",
//         });
//       }

//       filter.category = category;
//     }

//     // Filter by service area
//     if (area && area.trim()) {
//       filter.$or = [
//         { coverageType: "All Puducherry" },
//         {
//           coverageType: "Selected Areas",
//           serviceAreas: area.trim(),
//         },
//       ];
//     }

//     // Validate price filters
//     let minimumPrice;
//     let maximumPrice;

//     if (minPrice !== undefined) {
//       minimumPrice = Number(minPrice);

//       if (!Number.isFinite(minimumPrice) || minimumPrice < 0) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid minimum price.",
//         });
//       }
//     }

//     if (maxPrice !== undefined) {
//       maximumPrice = Number(maxPrice);

//       if (!Number.isFinite(maximumPrice) || maximumPrice < 0) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid maximum price.",
//         });
//       }
//     }

//     if (
//       minimumPrice !== undefined &&
//       maximumPrice !== undefined &&
//       minimumPrice > maximumPrice
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Minimum price cannot exceed maximum price.",
//       });
//     }

//     if (
//       minimumPrice !== undefined ||
//       maximumPrice !== undefined
//     ) {
//       filter.price = {};

//       if (minimumPrice !== undefined) {
//         filter.price.$gte = minimumPrice;
//       }

//       if (maximumPrice !== undefined) {
//         filter.price.$lte = maximumPrice;
//       }
//     }

//     // Sorting options
//     const sortOptions = {
//       newest: { createdAt: -1 },
//       "price-low": { price: 1, createdAt: -1 },
//       "price-high": { price: -1, createdAt: -1 },
//       "most-reviewed": { createdAt: -1 },
//       "highest-rated": { createdAt: -1 },
//     };

//     if (!sortOptions[sort]) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid sorting option.",
//       });
//     }

//     // Validate pagination
//     const pageNumber = Number(page);
//     const limitNumber = Number(limit);

//     if (
//       !Number.isInteger(pageNumber) ||
//       pageNumber < 1 ||
//       !Number.isInteger(limitNumber) ||
//       limitNumber < 1 ||
//       limitNumber > 50
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid pagination values.",
//       });
//     }

//     const skip = (pageNumber - 1) * limitNumber;

//     const [services, totalServices] = await Promise.all([
//       Service.find(filter)
//         .populate("category", "name slug")
//         .populate(
//           "provider",
//           "name profileImage experience workingDays workingHours availabilityStatus"
//         )
//         .sort(sortOptions[sort])
//         .skip(skip)
//         .limit(limitNumber)
//         .lean(),

//       Service.countDocuments(filter),
//     ]);

//     return res.status(200).json({
//       success: true,
//       message: "Public services retrieved successfully.",
//       services,
//       pagination: {
//         currentPage: pageNumber,
//         limit: limitNumber,
//         totalServices,
//         totalPages: Math.ceil(totalServices / limitNumber),
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };



const getPublicServiceById = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    // Validate service ID
    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    // Fetch service details, category, provider and images
    const service = await Service.findOne({
      _id: serviceId,
      visibility: "Visible",
      isDeleted: false,
    })
      .populate({
        path: "category",
        select: "name slug description icon",
        match: { isActive: true },
      })
      .populate({
        path: "provider",
        select:
          "name phone profileImage description experience workingDays workingHours availabilityStatus accountStatus",
        match: { accountStatus: "Active" },
      })
      .lean();

    if (!service || !service.category || !service.provider) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    // Fetch individual customer reviews
    const reviews = await Review.find({
      targetType: "Service",
      targetId: service._id,
      isDeleted: false,
    })
      .select("customerName rating comment createdAt")
      .sort({ createdAt: -1 })
      .lean();

    // Calculate rating summary
    const reviewSummary = await Review.aggregate([
      {
        $match: {
          targetType: "Service",
          targetId: service._id,
          isDeleted: false,
        },
      },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
          oneStar: {
            $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] },
          },
          twoStar: {
            $sum: { $cond: [{ $eq: ["$rating", 2] }, 1, 0] },
          },
          threeStar: {
            $sum: { $cond: [{ $eq: ["$rating", 3] }, 1, 0] },
          },
          fourStar: {
            $sum: { $cond: [{ $eq: ["$rating", 4] }, 1, 0] },
          },
          fiveStar: {
            $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] },
          },
        },
      },
    ]);

    const summary = reviewSummary[0];

    const ratingSummary = summary
      ? {
          totalReviews: summary.totalReviews,
          averageRating: Number(summary.averageRating.toFixed(1)),
          ratingDistribution: {
            1: summary.oneStar,
            2: summary.twoStar,
            3: summary.threeStar,
            4: summary.fourStar,
            5: summary.fiveStar,
          },
        }
      : {
          totalReviews: 0,
          averageRating: 0,
          ratingDistribution: {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0,
          },
        };

    return res.status(200).json({
      success: true,
      message: "Public service details retrieved successfully.",
      service,
      ratingSummary,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};


const getRecentlyAddedServices = async (req, res, next) => {
  try {
    const services = await Service.find({
      visibility: "Visible",
      isDeleted: false,
    })
      .populate({
        path: "category",
        select: "name slug",
        match: { isActive: true },
      })
      .populate({
        path: "provider",
        select:
          "name phone profileImage experience workingDays workingHours availabilityStatus accountStatus",
        match: { accountStatus: "Active" },
      })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    const availableServices = services.filter(
      (service) => service.provider && service.category
    );

    return res.status(200).json({
      success: true,
      message: "Recently added services retrieved successfully.",
      totalServices: availableServices.length,
      services: availableServices,
    });
  } catch (error) {
    next(error);
  }
};

// Get public service marketplace statistics
const getServiceStatistics = async (req, res, next) => {
  try {
    const [totalServices, totalProviders, totalCategories] =
      await Promise.all([
        Service.countDocuments({
          visibility: "Visible",
          isDeleted: false,
        }),

        require("../models/provider").countDocuments({
          accountStatus: "Active",
        }),

        Category.countDocuments({
          isActive: true,
        }),
      ]);

    return res.status(200).json({
      success: true,
      message: "Service statistics retrieved successfully.",
      statistics: {
        totalServices,
        totalProviders,
        totalCategories,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
           getServiceStatistics,
};
