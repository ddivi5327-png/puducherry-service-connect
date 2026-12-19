
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: ["Service", "Provider"],
      required: true,
    },

    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    customerName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({
  targetType: 1,
  targetId: 1,
  createdAt: -1,
});

module.exports = mongoose.model("Review", reviewSchema);
