
// const crypto = require("crypto");
// const mongoose = require("mongoose");

// const Review = require("../models/Review");
// const Service = require("../models/Service");
// const Provider = require("../models/provider");

// // Submit a service or provider review
// const submitReview = async (req, res, next) => {
//   try {
//    const {
//   targetType,
//   targetId,
//   customerName,
//   rating,
//   comment,
//   website,
// } = req.body;

// // Honeypot spam protection
// if (website && website.trim() !== "") {
//   return res.status(400).json({
//     success: false,
//     message: "Invalid review submission.",
//   });
// }
//     // Validate required fields
//     if (!targetType || !targetId || !rating || !comment) {
//       return res.status(400).json({
//         success: false,
//         message: "Please provide all required review details.",
//       });
//     }

//     // Validate review target type
//     if (!["Service", "Provider"].includes(targetType)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid review target type.",
//       });
//     }

//     // Validate target ID
//     if (!mongoose.Types.ObjectId.isValid(targetId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid service or provider ID.",
//       });
//     }

//     // Validate rating
//     const numericRating = Number(rating);

//     if (
//       !Number.isInteger(numericRating) ||
//       numericRating < 1 ||
//       numericRating > 5
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Rating must be a whole number between 1 and 5.",
//       });
//     }

//     // Validate comment
//     if (
//       typeof comment !== "string" ||
//       !comment.trim() ||
//       comment.trim().length > 1000
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Comment is required and must not exceed 1000 characters.",
//       });
//     }

//     // Validate optional customer name
//     if (
//       customerName !== undefined &&
//       (typeof customerName !== "string" ||
//         customerName.trim().length > 80)
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Customer name must not exceed 80 characters.",
//       });
//     }

//     // Check whether the review target exists
//     if (targetType === "Service") {
//       const service = await Service.findOne({
//         _id: targetId,
//         visibility: "Visible",
//         isDeleted: false,
//       });

//       if (!service) {
//         return res.status(404).json({
//           success: false,
//           message: "Service not found or unavailable.",
//         });
//       }
//     } else {
//       const provider = await Provider.findOne({
//         _id: targetId,
//         accountStatus: "Active",
//       });

//       if (!provider) {
//         return res.status(404).json({
//           success: false,
//           message: "Provider not found or unavailable.",
//         });
//       }
//     }

//     // Generate a private review management token
//     const managementToken = crypto.randomBytes(32).toString("hex");

//     const managementTokenHash = crypto
//       .createHash("sha256")
//       .update(managementToken)
//       .digest("hex");

//     // Save review with only the token hash
//     const review = await Review.create({
//       targetType,
//       targetId,
//       customerName: customerName?.trim() || "",
//       rating: numericRating,
//       comment: comment.trim(),
//       managementTokenHash,
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Review submitted successfully.",
//       review: {
//         id: review._id,
//         targetType: review.targetType,
//         targetId: review.targetId,
//         customerName: review.customerName,
//         rating: review.rating,
//         comment: review.comment,
//         createdAt: review.createdAt,
//       },
//       managementToken,
//       tokenMessage:
//         "Save this private token securely. It is required to edit or delete your review.",
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// const updateReview = async (req, res, next) => {
//   try {
//     const { reviewId } = req.params;
//     const { managementToken, customerName, rating, comment } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(reviewId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid review ID.",
//       });
//     }

//     if (
//       typeof managementToken !== "string" ||
//       !managementToken.trim()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Management token is required.",
//       });
//     }

//     const tokenHash = crypto
//       .createHash("sha256")
//       .update(managementToken.trim())
//       .digest("hex");

//     const review = await Review.findOne({
//       _id: reviewId,
//       managementTokenHash: tokenHash,
//       isDeleted: false,
//     });

//     if (!review) {
//       return res.status(404).json({
//         success: false,
//         message: "Review not found or invalid management token.",
//       });
//     }

//     if (
//       rating === undefined &&
//       comment === undefined &&
//       customerName === undefined
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Please provide at least one field to update.",
//       });
//     }

//     if (rating !== undefined) {
//       const numericRating = Number(rating);

//       if (
//         !Number.isInteger(numericRating) ||
//         numericRating < 1 ||
//         numericRating > 5
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Rating must be a whole number between 1 and 5.",
//         });
//       }

//       review.rating = numericRating;
//     }

//     if (comment !== undefined) {
//       if (
//         typeof comment !== "string" ||
//         !comment.trim() ||
//         comment.trim().length > 1000
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Comment is required and must not exceed 1000 characters.",
//         });
//       }

//       review.comment = comment.trim();
//     }

//     if (customerName !== undefined) {
//       if (
//         typeof customerName !== "string" ||
//         customerName.trim().length > 80
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Customer name must not exceed 80 characters.",
//         });
//       }

//       review.customerName = customerName.trim();
//     }

//     await review.save();

//     return res.status(200).json({
//       success: true,
//       message: "Review updated successfully.",
//       review: {
//         id: review._id,
//         targetType: review.targetType,
//         targetId: review.targetId,
//         customerName: review.customerName,
//         rating: review.rating,
//         comment: review.comment,
//         updatedAt: review.updatedAt,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// const deleteReview = async (req, res, next) => {
//   try {
//     const { reviewId } = req.params;
//     const { managementToken } = req.body;

//     // Validate review ID
//     if (!mongoose.Types.ObjectId.isValid(reviewId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid review ID.",
//       });
//     }

//     // Validate management token
//     if (
//       typeof managementToken !== "string" ||
//       !managementToken.trim()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Management token is required.",
//       });
//     }

//     // Hash the supplied token
//     const tokenHash = crypto
//       .createHash("sha256")
//       .update(managementToken.trim())
//       .digest("hex");

//     // Find the review using its ID and token hash
//     const review = await Review.findOne({
//       _id: reviewId,
//       managementTokenHash: tokenHash,
//       isDeleted: false,
//     });

//     if (!review) {
//       return res.status(404).json({
//         success: false,
//         message: "Review not found or invalid management token.",
//       });
//     }

//     // Soft delete the review
//     review.isDeleted = true;
//     review.deletedAt = new Date();

//     await review.save();

//     return res.status(200).json({
//       success: true,
//       message: "Review deleted successfully.",
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// const getReviews = async (req, res, next) => {
//   try {
//     const { targetType, targetId } = req.params;
//     const {
//       rating,
//       sort = "newest",
//       page = 1,
//       limit = 10,
//     } = req.query;

//     // Validate target type
//     if (!["Service", "Provider"].includes(targetType)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid review target type.",
//       });
//     }

//     // Validate target ID
//     if (!mongoose.Types.ObjectId.isValid(targetId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid service or provider ID.",
//       });
//     }

//     // Validate rating filter
//     if (rating !== undefined) {
//       const numericRating = Number(rating);

//       if (
//         !Number.isInteger(numericRating) ||
//         numericRating < 1 ||
//         numericRating > 5
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Rating filter must be between 1 and 5.",
//         });
//       }
//     }

//     // Validate sorting
//     if (!["newest", "oldest"].includes(sort)) {
//       return res.status(400).json({
//         success: false,
//         message: "Sort must be newest or oldest.",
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
//         message: "Page must be positive and limit must be between 1 and 50.",
//       });
//     }

//     // Build review query
//     const query = {
//       targetType,
//       targetId,
//       isDeleted: false,
//     };

//     if (rating !== undefined) {
//       query.rating = Number(rating);
//     }

//     // Get average rating and total review count
//     const summary = await Review.aggregate([
//       {
//         $match: {
//           targetType,
//           targetId: new mongoose.Types.ObjectId(targetId),
//           isDeleted: false,
//         },
//       },
//       {
//         $group: {
//           _id: null,
//           totalReviews: { $sum: 1 },
//           averageRating: { $avg: "$rating" },
//           ratingDistribution: {
//             $push: "$rating",
//           },
//         },
//       },
//     ]);

//     const totalReviews = summary[0]?.totalReviews || 0;
//     const averageRating = summary[0]?.averageRating || 0;

//     const ratingDistribution = {
//       1: 0,
//       2: 0,
//       3: 0,
//       4: 0,
//       5: 0,
//     };

//     if (summary[0]) {
//       summary[0].ratingDistribution.forEach((value) => {
//         ratingDistribution[value] += 1;
//       });
//     }

//     // Get filtered reviews
//     const filteredTotal = await Review.countDocuments(query);

//     const reviews = await Review.find(query)
//       .select("-managementTokenHash")
//       .sort({ createdAt: sort === "newest" ? -1 : 1 })
//       .skip((pageNumber - 1) * limitNumber)
//       .limit(limitNumber)
//       .lean();

//     return res.status(200).json({
//       success: true,
//       targetType,
//       targetId,
//       summary: {
//         totalReviews,
//         averageRating: Number(averageRating.toFixed(2)),
//         ratingDistribution,
//       },
//       pagination: {
//         currentPage: pageNumber,
//         limit: limitNumber,
//         totalFilteredReviews: filteredTotal,
//         totalPages: Math.ceil(filteredTotal / limitNumber),
//       },
//       reviews,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// module.exports = {
//   submitReview,
//     updateReview,
//       deleteReview,
//         getReviews,
// };














const mongoose = require("mongoose");

const Review = require("../models/Review");
const Service = require("../models/Service");
const Provider = require("../models/provider");

// Submit a service or provider review
const submitReview = async (req, res, next) => {
  try {
    const {
      targetType,
      targetId,
      customerName,
      rating,
      comment,
      website,
    } = req.body;

    // Honeypot spam protection
    if (typeof website === "string" && website.trim() !== "") {
      return res.status(400).json({
        success: false,
        message: "Invalid review submission.",
      });
    }

    // Validate required fields
    if (!targetType || !targetId || rating === undefined || !comment) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required review details.",
      });
    }

    if (!["Service", "Provider"].includes(targetType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review target type.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service or provider ID.",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number between 1 and 5.",
      });
    }

    if (
      typeof comment !== "string" ||
      !comment.trim() ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Comment is required and must not exceed 1000 characters.",
      });
    }

    if (
      customerName !== undefined &&
      (typeof customerName !== "string" ||
        customerName.trim().length > 80)
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer name must not exceed 80 characters.",
      });
    }

    // Check whether the review target exists
    if (targetType === "Service") {
      const service = await Service.findOne({
        _id: targetId,
        visibility: "Visible",
        isDeleted: false,
      });

      if (!service) {
        return res.status(404).json({
          success: false,
          message: "Service not found or unavailable.",
        });
      }
    } else {
      const provider = await Provider.findOne({
        _id: targetId,
        accountStatus: "Active",
      });

      if (!provider) {
        return res.status(404).json({
          success: false,
          message: "Provider not found or unavailable.",
        });
      }
    }

    // Save review
    const review = await Review.create({
      targetType,
      targetId,
      customerName: customerName?.trim() || "",
      rating: numericRating,
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review: {
        id: review._id,
        targetType: review.targetType,
        targetId: review.targetId,
        customerName: review.customerName,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get public reviews and rating summary
const getReviews = async (req, res, next) => {
  try {
    const { targetType, targetId } = req.params;

    const {
      rating,
      sort = "newest",
      page = 1,
      limit = 10,
    } = req.query;

    if (!["Service", "Provider"].includes(targetType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review target type.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service or provider ID.",
      });
    }

    if (rating !== undefined) {
      const numericRating = Number(rating);

      if (
        !Number.isInteger(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
      ) {
        return res.status(400).json({
          success: false,
          message: "Rating filter must be between 1 and 5.",
        });
      }
    }

    if (!["newest", "oldest"].includes(sort)) {
      return res.status(400).json({
        success: false,
        message: "Sort must be newest or oldest.",
      });
    }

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
        message: "Page must be positive and limit must be between 1 and 50.",
      });
    }

    const query = {
      targetType,
      targetId,
      isDeleted: false,
    };

    if (rating !== undefined) {
      query.rating = Number(rating);
    }

    // Calculate overall rating summary
    const summary = await Review.aggregate([
      {
        $match: {
          targetType,
          targetId: new mongoose.Types.ObjectId(targetId),
          isDeleted: false,
        },
      },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
          ratingDistribution: { $push: "$rating" },
        },
      },
    ]);

    const totalReviews = summary[0]?.totalReviews || 0;
    const averageRating = summary[0]?.averageRating || 0;

    const ratingDistribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    if (summary[0]) {
      summary[0].ratingDistribution.forEach((value) => {
        ratingDistribution[value] += 1;
      });
    }

    const filteredTotal = await Review.countDocuments(query);

    const reviews = await Review.find(query)
      .sort({ createdAt: sort === "newest" ? -1 : 1 })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber)
      .lean();

    return res.status(200).json({
      success: true,
      targetType,
      targetId,
      summary: {
        totalReviews,
        averageRating: Number(averageRating.toFixed(2)),
        ratingDistribution,
      },
      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalFilteredReviews: filteredTotal,
        totalPages: Math.ceil(filteredTotal / limitNumber),
      },
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitReview,
  getReviews,
};
