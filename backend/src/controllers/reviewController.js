
const mongoose = require("mongoose");
const crypto = require("crypto");

const Review = require("../models/Review");
const Service = require("../models/Service");
const Provider = require("../models/provider");

// Generate a secure management token
const generateManagementToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Hash management token before storing it
const hashManagementToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Compare management tokens safely
const verifyManagementToken = (providedToken, storedHash) => {
  if (
    typeof providedToken !== "string" ||
    !providedToken ||
    typeof storedHash !== "string" ||
    !storedHash
  ) {
    return false;
  }

  const providedHash = hashManagementToken(providedToken);

  const providedBuffer = Buffer.from(providedHash, "hex");
  const storedBuffer = Buffer.from(storedHash, "hex");

  return (
    providedBuffer.length === storedBuffer.length &&
    crypto.timingSafeEqual(providedBuffer, storedBuffer)
  );
};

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

    if (typeof website === "string" && website.trim() !== "") {
      return res.status(400).json({
        success: false,
        message: "Invalid review submission.",
      });
    }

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

    // Generate a private management token
    const managementToken = generateManagementToken();
    const managementTokenHash = hashManagementToken(managementToken);

    const review = await Review.create({
      targetType,
      targetId,
      customerName: customerName?.trim() || "",
      rating: numericRating,
      comment: comment.trim(),
      managementTokenHash,
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      managementToken,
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

// Update a review using its management token
const updateReview = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { managementToken, customerName, rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    if (!managementToken) {
      return res.status(401).json({
        success: false,
        message: "Management token is required.",
      });
    }

    const review = await Review.findOne({
      _id: reviewId,
      isDeleted: false,
    }).select("+managementTokenHash");

    if (
      !review ||
      !verifyManagementToken(
        managementToken,
        review.managementTokenHash
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid management token or review not found.",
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
          message: "Rating must be a whole number between 1 and 5.",
        });
      }

      review.rating = numericRating;
    }

    if (comment !== undefined) {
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

      review.comment = comment.trim();
    }

    if (customerName !== undefined) {
      if (
        typeof customerName !== "string" ||
        customerName.trim().length > 80
      ) {
        return res.status(400).json({
          success: false,
          message: "Customer name must not exceed 80 characters.",
        });
      }

      review.customerName = customerName.trim();
    }

    await review.save();

    return res.status(200).json({
      success: true,
      message: "Review updated successfully.",
      review: {
        id: review._id,
        targetType: review.targetType,
        targetId: review.targetId,
        customerName: review.customerName,
        rating: review.rating,
        comment: review.comment,
        updatedAt: review.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Delete a review using its management token
const deleteReview = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { managementToken } = req.body;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    if (!managementToken) {
      return res.status(401).json({
        success: false,
        message: "Management token is required.",
      });
    }

    const review = await Review.findOne({
      _id: reviewId,
      isDeleted: false,
    }).select("+managementTokenHash");

    if (
      !review ||
      !verifyManagementToken(
        managementToken,
        review.managementTokenHash
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid management token or review not found.",
      });
    }

    // Soft delete the review
    review.isDeleted = true;
    review.deletedAt = new Date();

    await review.save();

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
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
  updateReview,
  deleteReview,
  getReviews,
};
