
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");

const app = require("../src/app");

const Provider = require("../src/models/provider");
const Category = require("../src/models/Category");
const Service = require("../src/models/Service");
const Upload = require("../src/models/Upload");

let provider;
let token;
let service;
let category;

const uniqueId = () =>
  `${Date.now()}${Math.floor(Math.random() * 100000)}`;

const createTestService = async (providerId) => {
  return Service.create({
    provider: providerId,
    serviceName: "Test Upload Service",
    category: category._id,
    description: "Service created for automated image upload testing.",
    pricingDetails: "Starting from Rs. 500",
    price: 500,
    coverageType: "All Puducherry",
    serviceAreas: [],
    visibility: "Visible",
  });
};

// A minimal PNG signature accepted by the upload middleware.
const pngBuffer = Buffer.from([
  0x89, 0x50, 0x4e, 0x47,
  0x0d, 0x0a, 0x1a, 0x0a,
]);

const uploadImage = (serviceId, authToken = token) => {
  const req = request(app).post(
    `/api/uploads/${serviceId}/service-images`
  );

  if (authToken) {
    req.set("Authorization", `Bearer ${authToken}`);
  }

  return req.attach("images", pngBuffer, {
    filename: "test-image.png",
    contentType: "image/png",
  });
};

describe("Service Image Upload API", () => {
  beforeEach(async () => {
    const id = uniqueId();

    const passwordHash = await bcrypt.hash(
      "TestPassword@123",
      10
    );

    provider = await Provider.create({
      name: "Upload Test Provider",
      email: `upload${id}@example.com`,
      phone: `9${id.slice(-9)}`,
      passwordHash,
      description: "Provider profile for upload testing.",
      experience: 2,
      workingDays: ["Monday", "Tuesday"],
      workingHours: {
        start: "09:00",
        end: "18:00",
      },
      availabilityStatus: "Available",
      accountStatus: "Active",
    });

   token = jwt.sign(
  {
    id: provider._id,
    tokenVersion: provider.tokenVersion || 0,
  },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);

    category = await Category.findOne({
      isActive: true,
    });

    if (!category) {
      throw new Error("No active category found in test database.");
    }

    service = await createTestService(provider._id);
  });

  afterEach(async () => {
    const uploads = await Upload.find({
      provider: provider._id,
    });

    // Remove uploaded files from the local uploads folder.
    for (const upload of uploads) {
      if (upload.filePath && fs.existsSync(upload.filePath)) {
        fs.unlinkSync(upload.filePath);
      }
    }

    await Upload.deleteMany({
      provider: provider._id,
    });

    await Service.deleteMany({
      provider: provider._id,
    });

    await Provider.deleteOne({
      _id: provider._id,
    });
  });

  test("should upload a valid service image", async () => {
    const response = await uploadImage(service._id);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.totalImages).toBe(1);
    expect(response.body.images).toHaveLength(1);

    const updatedService = await Service.findById(service._id);

    expect(updatedService.images).toHaveLength(1);
    expect(updatedService.images[0].isMain).toBe(true);
  });

  test("should reject image upload without authentication", async () => {
    const response = await uploadImage(service._id, null);

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject upload for an invalid service ID", async () => {
    const response = await uploadImage("invalid-service-id");

    expect(response.statusCode).not.toBe(201);
    expect(response.body.success).toBe(false);
  });

  test("should retrieve service images", async () => {
    await uploadImage(service._id);

    const response = await request(app)
      .get(`/api/uploads/${service._id}/service-images`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.images).toBeInstanceOf(Array);
    expect(response.body.images).toHaveLength(1);
  });

  test("should reject retrieving images without authentication", async () => {
    const response = await request(app).get(
      `/api/uploads/${service._id}/service-images`
    );

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should set an uploaded image as the main image", async () => {
    await uploadImage(service._id);

    const updatedService = await Service.findById(service._id);
    const imageId = updatedService.images[0]._id;

    const response = await request(app)
      .patch(
        `/api/uploads/${service._id}/service-images/${imageId}/main`
      )
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const finalService = await Service.findById(service._id);

    expect(
      finalService.images.find((image) => image._id.equals(imageId))
        .isMain
    ).toBe(true);
  });

  test("should delete an uploaded service image", async () => {
    await uploadImage(service._id);

    const updatedService = await Service.findById(service._id);
    const imageId = updatedService.images[0]._id;

    const response = await request(app)
      .delete(
        `/api/uploads/${service._id}/service-images/${imageId}`
      )
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const finalService = await Service.findById(service._id);

    expect(finalService.images).toHaveLength(0);

    const uploadRecord = await Upload.findOne({
      service: service._id,
    });

    expect(uploadRecord).toBeNull();
  });

  test("should reject image management for another provider's service", async () => {
    const anotherId = uniqueId();

    const anotherProvider = await Provider.create({
      name: "Another Test Provider",
      email: `another${anotherId}@example.com`,
      phone: `8${anotherId.slice(-9)}`,
      passwordHash: await bcrypt.hash(
        "TestPassword@123",
        10
      ),
      description: "Another provider profile.",
      experience: 1,
      workingDays: ["Monday"],
      workingHours: {
        start: "09:00",
        end: "17:00",
      },
      availabilityStatus: "Available",
      accountStatus: "Active",
    });

    const anotherService = await createTestService(
      anotherProvider._id
    );

    try {
      const response = await request(app)
        .get(
          `/api/uploads/${anotherService._id}/service-images`
        )
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).not.toBe(200);
      expect(response.body.success).toBe(false);
    } finally {
      await Upload.deleteMany({
        provider: anotherProvider._id,
      });

      await Service.deleteMany({
        provider: anotherProvider._id,
      });

      await Provider.deleteOne({
        _id: anotherProvider._id,
      });
    }
  });
});
