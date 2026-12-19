

const request = require("supertest");
const mongoose = require("mongoose");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const app = require("../src/app");

const Provider = require("../src/models/provider");
const Category = require("../src/models/Category");
const Service = require("../src/models/Service");
const Review = require("../src/models/Review");

describe("Customer Reviews API", () => {
  let provider;
  let category;
  let service;

  const hashToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

  const validReview = {
    targetType: "Service",
    rating: 4,
    customerName: "Test Customer",
    comment: "Good service and professional work.",
  };

  beforeEach(async () => {
    provider = await Provider.create({
      name: "Review Test Provider",
      email: `review${Date.now()}@example.com`,
      phone: `${Date.now()}`.slice(-10),
      passwordHash: await bcrypt.hash("TestPassword123", 10),
      description: "Professional service provider in Puducherry.",
      experience: 3,
      workingDays: ["Monday", "Tuesday", "Wednesday"],
      workingHours: {
        start: "09:00",
        end: "18:00",
      },
      availabilityStatus: "Available",
      accountStatus: "Active",
    });

    category = await Category.create({
      name: `Review Test Category ${Date.now()}`,
      slug: `review-test-${Date.now()}`,
      description: "Category for review testing",
      displayOrder: 1,
      isActive: true,
    });

    service = await Service.create({
      provider: provider._id,
      serviceName: "Review Test Service",
      category: category._id,
      description: "Professional service testing description.",
      pricingDetails: "Starting from Rs. 500",
      price: 500,
      coverageType: "All Puducherry",
      serviceAreas: [],
      images: [],
      visibility: "Visible",
    });
  });

  afterEach(async () => {
    await Review.deleteMany({
      $or: [
        { targetId: service?._id },
        { targetId: provider?._id },
      ],
    });

    if (service?._id) {
      await Service.findByIdAndDelete(service._id);
    }

    if (category?._id) {
      await Category.findByIdAndDelete(category._id);
    }

    if (provider?._id) {
      await Provider.findByIdAndDelete(provider._id);
    }
  });

  test("should submit a service review successfully", async () => {
    const response = await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);

    const savedReview = await Review.findOne({
      targetType: "Service",
      targetId: service._id,
    }).select("+managementTokenHash");

    expect(savedReview).not.toBeNull();
    expect(savedReview.managementTokenHash).toBeTruthy();
    expect(response.body.managementToken).toBeTruthy();

    // The raw token must not be stored in MongoDB.
    expect(savedReview.managementTokenHash).not.toBe(
      response.body.managementToken
    );

    expect(savedReview.managementTokenHash).toBe(
      hashToken(response.body.managementToken)
    );
  });

  test("should submit a provider review successfully", async () => {
    const response = await request(app)
      .post("/api/reviews")
      .send({
        targetType: "Provider",
        targetId: provider._id.toString(),
        rating: 5,
        customerName: "Test Customer",
        comment: "Excellent provider.",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.managementToken).toBeTruthy();
  });

  test("should reject a review without a rating", async () => {
    const response = await request(app)
      .post("/api/reviews")
      .send({
        targetType: "Service",
        targetId: service._id.toString(),
        comment: "Good service.",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an invalid rating", async () => {
    const response = await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
        rating: 6,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an empty comment", async () => {
    const response = await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
        comment: "",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject a review with a filled honeypot field", async () => {
    const response = await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
        website: "spam-website.example",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Invalid review submission."
    );
  });

  test("should update a review using its management token", async () => {
    const submitResponse = await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
      });

    const managementToken = submitResponse.body.managementToken;

    const review = await Review.findOne({
      targetType: "Service",
      targetId: service._id,
    });

    const response = await request(app)
      .put(`/api/reviews/${review._id}`)
      .send({
        managementToken,
        rating: 5,
        customerName: "Updated Customer",
        comment: "Updated review comment.",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const updatedReview = await Review.findById(review._id);

    expect(updatedReview.rating).toBe(5);
    expect(updatedReview.comment).toBe("Updated review comment.");
    expect(updatedReview.customerName).toBe("Updated Customer");
  });

  test("should reject updating a review with an invalid token", async () => {
    const submitResponse = await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
      });

    const review = await Review.findOne({
      targetType: "Service",
      targetId: service._id,
    });

    const response = await request(app)
      .put(`/api/reviews/${review._id}`)
      .send({
        managementToken: "invalid-management-token",
        rating: 5,
        comment: "Trying to update this review.",
      });

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("should delete a review using its management token", async () => {
    const submitResponse = await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
      });

    const managementToken = submitResponse.body.managementToken;

    const review = await Review.findOne({
      targetType: "Service",
      targetId: service._id,
    });

    const response = await request(app)
      .delete(`/api/reviews/${review._id}`)
      .send({ managementToken });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedReview = await Review.findById(review._id);

    expect(deletedReview.isDeleted).toBe(true);
    expect(deletedReview.deletedAt).toBeTruthy();
  });

  test("should return reviews and rating summary", async () => {
    await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
      });

    const response = await request(app).get(
      `/api/reviews/Service/${service._id}`
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.reviews).toBeInstanceOf(Array);
    expect(response.body.summary).toBeTruthy();
    expect(response.body.summary.totalReviews).toBe(1);
    expect(response.body.summary.averageRating).toBe(4);
  });

  test("should filter reviews by rating", async () => {
    await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
        rating: 4,
      });

    const response = await request(app).get(
      `/api/reviews/Service/${service._id}?rating=4`
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.reviews.length).toBe(1);
    expect(response.body.reviews[0].rating).toBe(4);
  });

  test("should support oldest review sorting", async () => {
    await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
      });

    const response = await request(app).get(
      `/api/reviews/Service/${service._id}?sort=oldest`
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.reviews).toBeInstanceOf(Array);
  });

  test("should support pagination", async () => {
    await request(app)
      .post("/api/reviews")
      .send({
        ...validReview,
        targetId: service._id.toString(),
      });

    const response = await request(app).get(
      `/api/reviews/Service/${service._id}?page=1&limit=1`
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.pagination.currentPage).toBe(1);
    expect(response.body.pagination.limit).toBe(1);
  });

  test("should reject an invalid rating filter", async () => {
    const response = await request(app).get(
      `/api/reviews/Service/${service._id}?rating=8`
    );

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an invalid sorting option", async () => {
    const response = await request(app).get(
      `/api/reviews/Service/${service._id}?sort=random`
    );

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
