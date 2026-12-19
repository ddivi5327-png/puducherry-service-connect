
// const Provider = require("../models/provider");
// const Service = require("../models/Service");
// const Review = require("../models/Review");
// const mongoose = require("mongoose");

// // Get logged-in provider profile
// const getMyProfile = async (req, res) => {
//   try {
//     const provider = await Provider.findById(req.provider._id);

//     if (!provider) {
//       return res.status(404).json({
//         success: false,
//         message: "Provider profile not found.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Provider profile retrieved successfully.",
//       provider: {
//         id: provider._id,
//         name: provider.name,
//         email: provider.email,
//         phone: provider.phone,
//         profileImage: provider.profileImage,
//         description: provider.description,
//         experience: provider.experience,
//         workingDays: provider.workingDays,
//         workingHours: provider.workingHours,
//         availabilityStatus: provider.availabilityStatus,
//         accountStatus: provider.accountStatus,
//         createdAt: provider.createdAt,
//         updatedAt: provider.updatedAt,
//       },
//     });
//   } catch (error) {
//     console.error("Get provider profile error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to retrieve provider profile.",
//     });
//   }
// };

// // Update logged-in provider profile
// const updateMyProfile = async (req, res) => {
//   try {
//     const {
//       name,
//       description,
//       experience,
//       workingDays,
//       workingHours,
//       availabilityStatus,
//     } = req.body || {};

//     const provider = await Provider.findById(req.provider._id);

//     if (!provider) {
//       return res.status(404).json({
//         success: false,
//         message: "Provider profile not found.",
//       });
//     }

//     if (name !== undefined) {
//       if (typeof name !== "string" || !name.trim()) {
//         return res.status(400).json({
//           success: false,
//           message: "Please provide a valid provider name.",
//         });
//       }

//       provider.name = name.trim();
//     }

//     if (description !== undefined) {
//       if (
//         typeof description !== "string" ||
//         description.trim().length > 500
//       ) {
//         return res.status(400).json({
//           success: false,
//           message:
//             "Description must be text with a maximum of 500 characters.",
//         });
//       }

//       provider.description = description.trim();
//     }

//     if (experience !== undefined) {
//       const experienceValue = Number(experience);

//       if (
//         !Number.isFinite(experienceValue) ||
//         experienceValue < 0
//       ) {
//         return res.status(400).json({
//           success: false,
//           message:
//             "Experience must be a valid non-negative number.",
//         });
//       }

//       provider.experience = experienceValue;
//     }

//     if (workingDays !== undefined) {
//       const validDays = [
//         "Monday",
//         "Tuesday",
//         "Wednesday",
//         "Thursday",
//         "Friday",
//         "Saturday",
//         "Sunday",
//       ];

//       if (
//         !Array.isArray(workingDays) ||
//         !workingDays.every((day) => validDays.includes(day))
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Please provide valid working days.",
//         });
//       }

//       provider.workingDays = [...new Set(workingDays)];
//     }

//     if (workingHours !== undefined) {
//       if (
//         !workingHours ||
//         typeof workingHours !== "object" ||
//         Array.isArray(workingHours)
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Please provide valid working hours.",
//         });
//       }

//       const { start, end } = workingHours;
//       const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

//       if (
//         typeof start !== "string" ||
//         typeof end !== "string" ||
//         !timePattern.test(start) ||
//         !timePattern.test(end) ||
//         start >= end
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Please provide valid start and end times.",
//         });
//       }

//       provider.workingHours = { start, end };
//     }

//     if (availabilityStatus !== undefined) {
//       const validStatuses = [
//         "Available",
//         "Busy",
//         "Unavailable",
//       ];

//       if (!validStatuses.includes(availabilityStatus)) {
//         return res.status(400).json({
//           success: false,
//           message: "Please provide a valid availability status.",
//         });
//       }

//       provider.availabilityStatus = availabilityStatus;
//     }

//     await provider.save();

//     return res.status(200).json({
//       success: true,
//       message: "Provider profile updated successfully.",
//       provider: {
//         id: provider._id,
//         name: provider.name,
//         email: provider.email,
//         phone: provider.phone,
//         profileImage: provider.profileImage,
//         description: provider.description,
//         experience: provider.experience,
//         workingDays: provider.workingDays,
//         workingHours: provider.workingHours,
//         availabilityStatus: provider.availabilityStatus,
//         accountStatus: provider.accountStatus,
//         updatedAt: provider.updatedAt,
//       },
//     });
//   } catch (error) {
//     console.error("Update provider profile error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to update provider profile.",
//     });
//   }
// };

// // Get public provider details
// const getPublicProviderById = async (req, res, next) => {
//   try {
//     const { providerId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(providerId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid provider ID.",
//       });
//     }

//     const provider = await Provider.findOne({
//       _id: providerId,
//       accountStatus: "Active",
//     })
//       .select(
//         "name phone profileImage description experience workingDays workingHours availabilityStatus createdAt"
//       )
//       .lean();

//     if (!provider) {
//       return res.status(404).json({
//         success: false,
//         message: "Provider not found.",
//       });
//     }

//     // Retrieve the provider's visible services
//     const services = await Service.find({
//       provider: providerId,
//       visibility: "Visible",
//       isDeleted: false,
//     })
//       .populate("category", "name slug")
//       .select(
//         "serviceName category description pricingDetails price coverageType serviceAreas images createdAt"
//       )
//       .sort({ createdAt: -1 })
//       .lean();

//     // Calculate provider review summary
//     const reviewSummary = await Review.aggregate([
//       {
//         $match: {
//           targetType: "Provider",
//           targetId: new mongoose.Types.ObjectId(providerId),
//           isDeleted: false,
//         },
//       },
//       {
//         $group: {
//           _id: null,
//           totalReviews: { $sum: 1 },
//           averageRating: { $avg: "$rating" },
//           oneStar: {
//             $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] },
//           },
//           twoStar: {
//             $sum: { $cond: [{ $eq: ["$rating", 2] }, 1, 0] },
//           },
//           threeStar: {
//             $sum: { $cond: [{ $eq: ["$rating", 3] }, 1, 0] },
//           },
//           fourStar: {
//             $sum: { $cond: [{ $eq: ["$rating", 4] }, 1, 0] },
//           },
//           fiveStar: {
//             $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] },
//           },
//         },
//       },
//     ]);

//     const summary = reviewSummary[0];

//     const ratingSummary = summary
//       ? {
//           totalReviews: summary.totalReviews,
//           averageRating: Number(summary.averageRating.toFixed(1)),
//           ratingDistribution: {
//             1: summary.oneStar,
//             2: summary.twoStar,
//             3: summary.threeStar,
//             4: summary.fourStar,
//             5: summary.fiveStar,
//           },
//         }
//       : {
//           totalReviews: 0,
//           averageRating: 0,
//           ratingDistribution: {
//             1: 0,
//             2: 0,
//             3: 0,
//             4: 0,
//             5: 0,
//           },
//         };

//     return res.status(200).json({
//       success: true,
//       message: "Public provider details retrieved successfully.",
//       provider,
//       ratingSummary,
//       totalServices: services.length,
//       services,
//     });
//   } catch (error) {
//     next(error);
//   }
// };
// // Get four popular active providers
// const getPopularProviders = async (req, res, next) => {
//   try {
//     const popularProviders = await Review.aggregate([
//       {
//         $match: {
//           targetType: "Provider",
//           isDeleted: false,
//         },
//       },
//       {
//         $group: {
//           _id: "$targetId",
//           totalReviews: { $sum: 1 },
//           averageRating: { $avg: "$rating" },
//         },
//       },
//       {
//         $match: {
//           totalReviews: { $gte: 1 },
//         },
//       },
//       {
//         $sort: {
//           averageRating: -1,
//           totalReviews: -1,
//         },
//       },
//       {
//         $limit: 4,
//       },
//       {
//         $lookup: {
//           from: Provider.collection.name,
//           localField: "_id",
//           foreignField: "_id",
//           as: "provider",
//         },
//       },
//       {
//         $unwind: "$provider",
//       },
//       {
//         $match: {
//           "provider.accountStatus": "Active",
//         },
//       },
//       {
//         $project: {
//           _id: "$provider._id",
//           name: "$provider.name",
//           phone: "$provider.phone",
//           profileImage: "$provider.profileImage",
//           description: "$provider.description",
//           experience: "$provider.experience",
//           availabilityStatus: "$provider.availabilityStatus",
//           totalReviews: 1,
//           averageRating: {
//             $round: ["$averageRating", 1],
//           },
//         },
//       },
//     ]);

//     return res.status(200).json({
//       success: true,
//       message: "Popular providers retrieved successfully.",
//       totalProviders: popularProviders.length,
//       providers: popularProviders,
//     });
//   } catch (error) {
//     next(error);
//   }
// };


// // Get four highest-rated active providers
// const getHighestRatedProviders = async (req, res, next) => {
//   try {
//     const highestRatedProviders = await Review.aggregate([
//       {
//         $match: {
//           targetType: "Provider",
//           isDeleted: false,
//         },
//       },
//       {
//         $group: {
//           _id: "$targetId",
//           totalReviews: { $sum: 1 },
//           averageRating: { $avg: "$rating" },
//         },
//       },
//       {
//         // Providers must have at least 3 reviews
//         $match: {
//           totalReviews: { $gte: 3 },
//         },
//       },
//       {
//         $sort: {
//           averageRating: -1,
//           totalReviews: -1,
//         },
//       },
//       {
//         $lookup: {
//           from: Provider.collection.name,
//           localField: "_id",
//           foreignField: "_id",
//           as: "provider",
//         },
//       },
//       {
//         $unwind: "$provider",
//       },
//       {
//         $match: {
//           "provider.accountStatus": "Active",
//         },
//       },
//       {
//         $limit: 4,
//       },
//       {
//         $project: {
//           _id: "$provider._id",
//           name: "$provider.name",
//           profileImage: "$provider.profileImage",
//           experience: "$provider.experience",
//           availabilityStatus: "$provider.availabilityStatus",
//           totalReviews: 1,
//           averageRating: {
//             $round: ["$averageRating", 1],
//           },
//         },
//       },
//     ]);

//     return res.status(200).json({
//       success: true,
//       message: "Highest-rated providers retrieved successfully.",
//       totalProviders: highestRatedProviders.length,
//       providers: highestRatedProviders,
//     });
//   } catch (error) {
//     next(error);
//   }
// };
// module.exports = {
//   getMyProfile,
//   updateMyProfile,
//   getPublicProviderById,
//    getPopularProviders,
//      getHighestRatedProviders,
// };

const Provider = require("../models/provider");
const Service = require("../models/Service");
const Review = require("../models/Review");
const mongoose = require("mongoose");

// Provider name validation
const isValidProviderName = (name) => {
  const trimmedName = name.trim();

  if (trimmedName.length < 2 || trimmedName.length > 80) {
    return false;
  }

  // Allow Unicode letters, spaces, dots, apostrophes and hyphens.
  // Require at least one letter.
  const namePattern = /^[\p{L}][\p{L}\s.'’-]*[\p{L}.]$|^[\p{L}]$/u;

  return namePattern.test(trimmedName);
};

// Get logged-in provider profile
const getMyProfile = async (req, res) => {
  try {
    const provider = await Provider.findById(req.provider._id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Provider profile retrieved successfully.",
      provider: {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        phone: provider.phone,
        profileImage: provider.profileImage,
        description: provider.description,
        experience: provider.experience,
        workingDays: provider.workingDays,
        workingHours: provider.workingHours,
        availabilityStatus: provider.availabilityStatus,
        accountStatus: provider.accountStatus,
        createdAt: provider.createdAt,
        updatedAt: provider.updatedAt,
      },
    });
  } catch (error) {
    console.error("Get provider profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve provider profile.",
    });
  }
};

// Update logged-in provider profile
const updateMyProfile = async (req, res) => {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid profile details.",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "experience",
      "workingDays",
      "workingHours",
      "availabilityStatus",
    ];

    const suppliedFields = Object.keys(req.body);

    if (
      suppliedFields.length === 0 ||
      suppliedFields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide at least one valid profile field to update.",
      });
    }

    const {
      name,
      description,
      experience,
      workingDays,
      workingHours,
      availabilityStatus,
    } = req.body;

    const provider = await Provider.findById(req.provider._id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    // Validate provider name
    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !isValidProviderName(name)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Name must be 2–80 characters and contain letters, spaces, dots, apostrophes or hyphens.",
        });
      }

      provider.name = name.trim();
    }

    // Validate description
    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.trim().length > 500
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Description must be text with a maximum of 500 characters.",
        });
      }

      provider.description = description.trim();
    }

    // Validate experience
    if (experience !== undefined) {
      if (
        typeof experience !== "number" &&
        typeof experience !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Experience must be a whole number between 0 and 60.",
        });
      }

      if (
        typeof experience === "string" &&
        experience.trim() === ""
      ) {
        return res.status(400).json({
          success: false,
          message: "Experience must be a whole number between 0 and 60.",
        });
      }

      const experienceValue = Number(experience);

      if (
        !Number.isInteger(experienceValue) ||
        experienceValue < 0 ||
        experienceValue > 60
      ) {
        return res.status(400).json({
          success: false,
          message: "Experience must be a whole number between 0 and 60.",
        });
      }

      provider.experience = experienceValue;
    }

    // Validate working days
    if (workingDays !== undefined) {
      const validDays = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ];

      if (
        !Array.isArray(workingDays) ||
        !workingDays.every(
          (day) => typeof day === "string" && validDays.includes(day)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid working days.",
        });
      }

      provider.workingDays = [...new Set(workingDays)];
    }

    // Validate working hours
    if (workingHours !== undefined) {
      if (
        !workingHours ||
        typeof workingHours !== "object" ||
        Array.isArray(workingHours)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid working hours.",
        });
      }

      const { start, end } = workingHours;
      const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

      if (
        typeof start !== "string" ||
        typeof end !== "string" ||
        !timePattern.test(start) ||
        !timePattern.test(end) ||
        start >= end
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid start and end times.",
        });
      }

      provider.workingHours = { start, end };
    }

    // Validate availability status
    if (availabilityStatus !== undefined) {
      const validStatuses = [
        "Available",
        "Busy",
        "Unavailable",
      ];

      if (
        typeof availabilityStatus !== "string" ||
        !validStatuses.includes(availabilityStatus)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid availability status.",
        });
      }

      provider.availabilityStatus = availabilityStatus;
    }

    await provider.save();

    return res.status(200).json({
      success: true,
      message: "Provider profile updated successfully.",
      provider: {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        phone: provider.phone,
        profileImage: provider.profileImage,
        description: provider.description,
        experience: provider.experience,
        workingDays: provider.workingDays,
        workingHours: provider.workingHours,
        availabilityStatus: provider.availabilityStatus,
        accountStatus: provider.accountStatus,
        updatedAt: provider.updatedAt,
      },
    });
  } catch (error) {
    console.error("Update provider profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update provider profile.",
    });
  }
};

// Get public provider details
const getPublicProviderById = async (req, res, next) => {
  try {
    const { providerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider ID.",
      });
    }

    const provider = await Provider.findOne({
      _id: providerId,
      accountStatus: "Active",
    })
      .select(
        "name phone profileImage description experience workingDays workingHours availabilityStatus createdAt"
      )
      .lean();

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found.",
      });
    }

    const services = await Service.find({
      provider: providerId,
      visibility: "Visible",
      isDeleted: false,
    })
      .populate("category", "name slug")
      .select(
        "serviceName category description pricingDetails price coverageType serviceAreas images createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    // Calculate provider review summary
    const reviewSummary = await Review.aggregate([
      {
        $match: {
          targetType: "Provider",
          targetId: new mongoose.Types.ObjectId(providerId),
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
      message: "Public provider details retrieved successfully.",
      provider,
      ratingSummary,
      totalServices: services.length,
      services,
    });
  } catch (error) {
    next(error);
  }
};

// Get four popular active providers
const getPopularProviders = async (req, res, next) => {
  try {
    const popularProviders = await Review.aggregate([
      {
        $match: {
          targetType: "Provider",
          isDeleted: false,
        },
      },
      {
        $group: {
          _id: "$targetId",
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
      {
        $match: {
          totalReviews: { $gte: 1 },
        },
      },
      {
        $sort: {
          averageRating: -1,
          totalReviews: -1,
        },
      },
      {
        $limit: 4,
      },
      {
        $lookup: {
          from: Provider.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "provider",
        },
      },
      {
        $unwind: "$provider",
      },
      {
        $match: {
          "provider.accountStatus": "Active",
        },
      },
      {
        $project: {
          _id: "$provider._id",
          name: "$provider.name",
          phone: "$provider.phone",
          profileImage: "$provider.profileImage",
          description: "$provider.description",
          experience: "$provider.experience",
          availabilityStatus: "$provider.availabilityStatus",
          totalReviews: 1,
          averageRating: {
            $round: ["$averageRating", 1],
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Popular providers retrieved successfully.",
      totalProviders: popularProviders.length,
      providers: popularProviders,
    });
  } catch (error) {
    next(error);
  }
};

// Get four highest-rated active providers
const getHighestRatedProviders = async (req, res, next) => {
  try {
    const highestRatedProviders = await Review.aggregate([
      {
        $match: {
          targetType: "Provider",
          isDeleted: false,
        },
      },
      {
        $group: {
          _id: "$targetId",
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
      {
        $match: {
          totalReviews: { $gte: 3 },
        },
      },
      {
        $sort: {
          averageRating: -1,
          totalReviews: -1,
        },
      },
      {
        $lookup: {
          from: Provider.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "provider",
        },
      },
      {
        $unwind: "$provider",
      },
      {
        $match: {
          "provider.accountStatus": "Active",
        },
      },
      {
        $limit: 4,
      },
      {
        $project: {
          _id: "$provider._id",
          name: "$provider.name",
          profileImage: "$provider.profileImage",
          experience: "$provider.experience",
          availabilityStatus: "$provider.availabilityStatus",
          totalReviews: 1,
          averageRating: {
            $round: ["$averageRating", 1],
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Highest-rated providers retrieved successfully.",
      totalProviders: highestRatedProviders.length,
      providers: highestRatedProviders,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getPublicProviderById,
  getPopularProviders,
  getHighestRatedProviders,
};
