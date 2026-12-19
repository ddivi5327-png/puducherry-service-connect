
const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Provider name is required."],
      trim: true,
      minlength: [2, "Provider name must contain at least 2 characters."],
      maxlength: [80, "Provider name cannot exceed 80 characters."],
      validate: {
        validator: function (value) {
          const namePattern =
            /^[\p{L}][\p{L}\s.'’-]*[\p{L}.]$|^[\p{L}]$/u;

          return namePattern.test(value.trim());
        },
        message:
          "Provider name can contain letters, spaces, dots, apostrophes and hyphens only.",
      },
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    profileImage: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      maxlength: 500,
      default: "",
      trim: true,
    },

    experience: {
      type: Number,
      min: [0, "Experience cannot be negative."],
      max: [60, "Experience cannot exceed 60 years."],
      validate: {
        validator: Number.isInteger,
        message: "Experience must be a whole number.",
      },
      default: 0,
    },

    workingDays: {
      type: [String],
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      default: [],
    },

    workingHours: {
      start: {
        type: String,
        default: "",
      },
      end: {
        type: String,
        default: "",
      },
    },

    availabilityStatus: {
      type: String,
      enum: ["Available", "Busy", "Unavailable"],
      default: "Available",
    },

    accountStatus: {
      type: String,
      enum: ["Active", "Disabled"],
      default: "Active",
    },

    // Login security
    failedLoginAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    loginLockedUntil: {
      type: Date,
      default: null,
    },

    // Password reset
    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    passwordResetExpiresAt: {
      type: Date,
      default: null,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Provider", providerSchema);
