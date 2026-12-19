
const express = require("express");
const cors = require("cors");
const path = require("path");

const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

// Import routes
const authRoutes = require("./routes/authRoutes");
const providerRoutes = require("./routes/providerRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const areaRoutes = require("./routes/areaRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/areas", areaRoutes);
app.use("/api/reviews", reviewRoutes);

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend is working correctly",
  });
});

// Serve uploaded images
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;
