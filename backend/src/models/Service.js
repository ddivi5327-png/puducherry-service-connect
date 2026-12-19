
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
    },

    serviceName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    description: {
      type: String,
      required: true,
      maxlength: 1000,
      trim: true,
    },

    pricingDetails: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      min: 0,
      default: null,
    },

    coverageType: {
      type: String,
      enum: ["All Puducherry", "Selected Areas"],
      required: true,
    },

    serviceAreas: {
      type: [String],
      default: [],
    },

    images: {
      type: [
        {
          imageUrl: {
            type: String,
            required: true,
          },
          isMain: {
            type: Boolean,
            default: false,
          },
        },
      ],
      validate: {
        validator: (images) => images.length <= 5,
        message: "A service can have a maximum of 5 images.",
      },
    },

    visibility: {
      type: String,
      enum: ["Visible", "Hidden"],
      default: "Visible",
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

serviceSchema.index({ provider: 1, createdAt: -1 });
serviceSchema.index({ category: 1, visibility: 1 });
serviceSchema.index({ serviceName: "text" });

module.exports = mongoose.model("Service", serviceSchema);
