
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = require("../src/app");
const Provider = require("../src/models/provider");
const Category = require("../src/models/Category");
const Service = require("../src/models/Service");

let provider;
let token;
let category;

const getServiceData = () => ({
  serviceName: "Test Electrical Service",
  category: category._id.toString(),
  description: "Professional electrical services across Puducherry.",
  pricingDetails: "Starting from Rs. 500",
  price: 500,
  coverageType: "All Puducherry",
  serviceAreas: [],
});

const createTestService = async () => {
  const response = await request(app)
    .post("/api/services")
    .set("Authorization", `Bearer ${token}`)
    .send(getServiceData());

  return response;
};

beforeEach(async () => {
  const uniqueId = `${Date.now()}${Math.floor(Math.random() * 10000)}`;

  provider = await Provider.create({
    name: "Service Test Provider",
    email: `servicetest${uniqueId}@example.com`,
    phone: `9${uniqueId.slice(-9)}`,
    passwordHash: await bcrypt.hash("TestPass@123", 12),
    description: "Professional service provider in Puducherry.",
    experience: 3,
    workingDays: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
    ],
    workingHours: {
      start: "09:00",
      end: "18:00",
    },
    availabilityStatus: "Available",
  });

  token = jwt.sign(
  {
    id: provider._id,
    tokenVersion: provider.tokenVersion || 0,
  },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);

  category = await Category.findOne({ isActive: true });

  if (!category) {
    throw new Error("No active test category found.");
  }
});

afterEach(async () => {
  if (provider) {
    await Service.deleteMany({ provider: provider._id });
    await Provider.deleteOne({ _id: provider._id });
  }
});

// CREATE SERVICE TESTS

describe("Create Service API", () => {
  test("should create a service successfully", async () => {
    const response = await createTestService();

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.service.serviceName).toBe(
      "Test Electrical Service"
    );
    expect(response.body.service.price).toBe(500);
    expect(response.body.service.visibility).toBe("Visible");
  });

  test("should reject service creation without authentication", async () => {
    const response = await request(app)
      .post("/api/services")
      .send(getServiceData());

    expect(response.statusCode).toBe(401);
  });

  test("should reject missing required service details", async () => {
    const response = await request(app)
      .post("/api/services")
      .set("Authorization", `Bearer ${token}`)
      .send({
        serviceName: "Test Service",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an invalid coverage type", async () => {
    const response = await request(app)
      .post("/api/services")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...getServiceData(),
        coverageType: "Other Location",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Invalid service coverage type."
    );
  });

  test("should require at least one area for selected-area coverage", async () => {
    const response = await request(app)
      .post("/api/services")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...getServiceData(),
        coverageType: "Selected Areas",
        serviceAreas: [],
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Please select at least one service area."
    );
  });

  test("should reject an invalid service price", async () => {
    const response = await request(app)
      .post("/api/services")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...getServiceData(),
        price: -100,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Please provide a valid service price."
    );
  });
});

// GET PROVIDER SERVICES TESTS

describe("Get My Services API", () => {
  test("should retrieve the provider's services", async () => {
    await createTestService();

    const response = await request(app)
      .get("/api/services/my-services")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.totalServices).toBe(1);
    expect(response.body.services[0].serviceName).toBe(
      "Test Electrical Service"
    );
    expect(response.body.services[0].category.name).toBeDefined();
  });

  test("should reject requests without authentication", async () => {
    const response = await request(app)
      .get("/api/services/my-services");

    expect(response.statusCode).toBe(401);
  });
});

// UPDATE SERVICE TESTS

describe("Update Service API", () => {
  test("should update a service successfully", async () => {
    const created = await createTestService();
    const serviceId = created.body.service._id;

    const response = await request(app)
      .put(`/api/services/${serviceId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        serviceName: "Updated Electrical Service",
        description: "Updated professional electrical services.",
        price: 750,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.service.serviceName).toBe(
      "Updated Electrical Service"
    );
    expect(response.body.service.price).toBe(750);
  });

  test("should reject updating a service that does not exist", async () => {
    const response = await request(app)
      .put("/api/services/507f1f77bcf86cd799439011")
      .set("Authorization", `Bearer ${token}`)
      .send({
        serviceName: "Updated Service",
      });

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });
});

// SERVICE VISIBILITY TESTS

describe("Service Visibility API", () => {
  test("should hide a visible service", async () => {
    const created = await createTestService();
    const serviceId = created.body.service._id;

    const response = await request(app)
      .patch(`/api/services/${serviceId}/visibility`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.service.visibility).toBe("Hidden");
  });

  test("should make a hidden service visible again", async () => {
    const created = await createTestService();
    const serviceId = created.body.service._id;

    await request(app)
      .patch(`/api/services/${serviceId}/visibility`)
      .set("Authorization", `Bearer ${token}`);

    const response = await request(app)
      .patch(`/api/services/${serviceId}/visibility`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.service.visibility).toBe("Visible");
  });
});

// DELETE SERVICE TESTS

describe("Delete Service API", () => {
  test("should soft-delete a service successfully", async () => {
    const created = await createTestService();
    const serviceId = created.body.service._id;

    const response = await request(app)
      .delete(`/api/services/${serviceId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.service.isDeleted).toBe(true);
    expect(response.body.service.visibility).toBe("Hidden");
  });

  test("should return deleted services", async () => {
    const created = await createTestService();
    const serviceId = created.body.service._id;

    await request(app)
      .delete(`/api/services/${serviceId}`)
      .set("Authorization", `Bearer ${token}`);

    const response = await request(app)
      .get("/api/services/my-services/deleted")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.totalServices).toBe(1);
    expect(response.body.services[0]._id).toBe(serviceId);
  });
});

// RESTORE SERVICE TESTS

describe("Restore Service API", () => {
  test("should restore a deleted service successfully", async () => {
    const created = await createTestService();
    const serviceId = created.body.service._id;

    await request(app)
      .delete(`/api/services/${serviceId}`)
      .set("Authorization", `Bearer ${token}`);

    const response = await request(app)
      .patch(`/api/services/${serviceId}/restore`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.service.isDeleted).toBe(false);
    expect(response.body.service.visibility).toBe("Hidden");
  });
});

describe("Service Statistics API", () => {
  test("should retrieve service statistics successfully", async () => {
    await createTestService();

    const response = await request(app)
      .get("/api/services/statistics");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.statistics).toHaveProperty(
      "totalServices"
    );
    expect(response.body.statistics).toHaveProperty(
      "totalProviders"
    );
    expect(response.body.statistics).toHaveProperty(
      "totalCategories"
    );

    expect(response.body.statistics.totalServices).toBe(1);
    expect(response.body.statistics.totalProviders).toBe(1);
    expect(response.body.statistics.totalCategories).toBeGreaterThan(0);
  });

  test("should allow access without authentication", async () => {
    const response = await request(app)
      .get("/api/services/statistics");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
