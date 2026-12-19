
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const Provider = require("../src/models/provider");

let providerId;
let providerEmail;
let providerPhone;
let token;

beforeEach(async () => {
  const uniqueId = `${Date.now()}${Math.floor(Math.random() * 10000)}`;

  providerEmail = `profiletest${uniqueId}@example.com`;
  providerPhone = `90000${uniqueId.slice(-5)}`;

  const provider = await Provider.create({
    name: "Profile Test Provider",
    email: providerEmail,
    phone: providerPhone,
    passwordHash: await bcrypt.hash("TestPass@123", 12),
  });

  providerId = provider._id;

token = jwt.sign(
  {
    id: provider._id,
    tokenVersion: provider.tokenVersion || 0,
  },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);
});

afterEach(async () => {
  if (providerId) {
    await Provider.deleteOne({ _id: providerId });
  }
});

// GET PROVIDER PROFILE

describe("Get Provider Profile API", () => {
  test("should return the logged-in provider profile", async () => {
    const response = await request(app)
      .get("/api/providers/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.provider.email).toBe(providerEmail);
    expect(response.body.provider.name).toBe("Profile Test Provider");
    expect(response.body.provider).not.toHaveProperty("passwordHash");
  });

  test("should reject requests without authentication", async () => {
    const response = await request(app)
      .get("/api/providers/me");

    expect(response.statusCode).toBe(401);
  });
});

// UPDATE PROVIDER PROFILE

describe("Update Provider Profile API", () => {
  test("should update the provider profile successfully", async () => {
    const response = await request(app)
      .put("/api/providers/me")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Updated Test Provider",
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

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.provider.name).toBe("Updated Test Provider");
    expect(response.body.provider.description).toBe(
      "Professional service provider in Puducherry."
    );
    expect(response.body.provider.experience).toBe(3);
    expect(response.body.provider.workingDays).toHaveLength(5);
    expect(response.body.provider.workingHours.start).toBe("09:00");
    expect(response.body.provider.workingHours.end).toBe("18:00");
  });

  test("should reject profile updates without authentication", async () => {
    const response = await request(app)
      .put("/api/providers/me")
      .send({
        name: "Updated Test Provider",
      });

    expect(response.statusCode).toBe(401);
  });

  test("should reject a description longer than 500 characters", async () => {
    const response = await request(app)
      .put("/api/providers/me")
      .set("Authorization", `Bearer ${token}`)
      .send({
        description: "A".repeat(501),
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject invalid working hours", async () => {
    const response = await request(app)
      .put("/api/providers/me")
      .set("Authorization", `Bearer ${token}`)
      .send({
        workingHours: {
          start: "18:00",
          end: "09:00",
        },
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
