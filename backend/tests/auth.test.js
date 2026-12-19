
const request = require("supertest");
const bcrypt = require("bcryptjs");
const app = require("../src/app");
const Provider = require("../src/models/provider");
const crypto = require("crypto");

let testCounter = 0;
let testEmails = [];
let testPhones = [];

const getTestDetails = () => {
  testCounter++;

  const uniqueId = `${Date.now()}${testCounter}`;

  const email = `testprovider${uniqueId}@example.com`;
  const phone = `90000${String(testCounter).padStart(5, "0")}`;

  testEmails.push(email);
  testPhones.push(phone);

  return { email, phone };
};

const createExistingProvider = async (extraFields = {}) => {
  const { email, phone } = getTestDetails();

  return Provider.create({
    name: "Existing Test Provider",
    email,
    phone,
    passwordHash: await bcrypt.hash("TestPass@123", 12),
    ...extraFields,
  });
};

afterEach(async () => {
  await Provider.deleteMany({
    $or: [
      { email: { $in: testEmails } },
      { phone: { $in: testPhones } },
    ],
  });

  testEmails = [];
  testPhones = [];
});

// PROVIDER REGISTRATION TESTS

describe("Provider Registration API", () => {
  test("should register a provider successfully", async () => {
    const { email, phone } = getTestDetails();

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Provider",
        email,
        phone,
        password: "TestPass@123",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(response.body.provider.email).toBe(email);
    expect(response.body.provider.name).toBe("Test Provider");
    expect(response.body.provider).not.toHaveProperty("passwordHash");
  });

  test("should reject missing required fields", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Provider",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an invalid email address", async () => {
    const { phone } = getTestDetails();

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Provider",
        email: "invalid-email",
        phone,
        password: "TestPass@123",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Please provide a valid email address."
    );
  });

  test("should reject a password shorter than 8 characters", async () => {
    const { email, phone } = getTestDetails();

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Provider",
        email,
        phone,
        password: "12345",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Password must contain at least 8 characters."
    );
  });

  test("should reject an already registered email", async () => {
    const existingProvider = await createExistingProvider();
    const { phone } = getTestDetails();

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Another Provider",
        email: existingProvider.email,
        phone,
        password: "TestPass@123",
      });

    expect(response.statusCode).toBe(409);
    expect(response.body.message).toBe(
      "Email is already registered."
    );
  });

  test("should reject an already registered phone number", async () => {
    const existingProvider = await createExistingProvider();
    const { email } = getTestDetails();

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Another Provider",
        email,
        phone: existingProvider.phone,
        password: "TestPass@123",
      });

    expect(response.statusCode).toBe(409);
    expect(response.body.message).toBe(
      "Phone number is already registered."
    );
  });
});

// PROVIDER LOGIN TESTS

describe("Provider Login API", () => {
  test("should login a provider successfully", async () => {
    const existingProvider = await createExistingProvider();

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: existingProvider.email,
        password: "TestPass@123",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Login successful.");
    expect(response.body.token).toBeDefined();
    expect(response.body.provider.email).toBe(existingProvider.email);
    expect(response.body.provider).not.toHaveProperty("passwordHash");
  });

  test("should reject missing login credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Please provide valid email and password."
    );
  });

  test("should reject an unregistered email", async () => {
    const { email } = getTestDetails();

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email,
        password: "TestPass@123",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe(
      "Invalid email or password."
    );
  });

  test("should reject an incorrect password", async () => {
    const existingProvider = await createExistingProvider();

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: existingProvider.email,
        password: "WrongPass@123",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe(
      "Invalid email or password."
    );
  });

  test("should reject login for a disabled provider", async () => {
    const existingProvider = await createExistingProvider({
      accountStatus: "Disabled",
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: existingProvider.email,
        password: "TestPass@123",
      });

    expect(response.statusCode).toBe(403);
    expect(response.body.message).toBe(
      "Your account is disabled."
    );
  });

  test("should lock the account after five incorrect passwords", async () => {
    const existingProvider = await createExistingProvider();

    let response;

    for (let attempt = 1; attempt <= 5; attempt++) {
      response = await request(app)
        .post("/api/auth/login")
        .send({
          email: existingProvider.email,
          password: "WrongPass@123",
        });
    }

    expect(response.statusCode).toBe(423);
    expect(response.body.message).toBe(
      "Too many incorrect attempts. Try again after 15 minutes."
    );

    const updatedProvider = await Provider.findById(
      existingProvider._id
    );

    expect(updatedProvider.failedLoginAttempts).toBe(5);
    expect(updatedProvider.loginLockedUntil).toBeInstanceOf(Date);
    expect(updatedProvider.loginLockedUntil.getTime()).toBeGreaterThan(
      Date.now()
    );
  });
});

// PASSWORD RESET TESTS

describe("Password Reset API", () => {
  const testResetToken = "01".repeat(32);

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("should request password reset successfully", async () => {
    const provider = await createExistingProvider();

    jest.spyOn(crypto, "randomBytes").mockReturnValue(
      Buffer.from(testResetToken, "hex")
    );

    const response = await request(app)
      .post("/api/auth/forgot-password")
      .send({
        email: provider.email,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body).not.toHaveProperty("token");

    const updatedProvider = await Provider.findById(provider._id)
      .select("+passwordResetTokenHash");

    const expectedHash = crypto
      .createHash("sha256")
      .update(testResetToken)
      .digest("hex");

    expect(updatedProvider.passwordResetTokenHash).toBe(expectedHash);
    expect(updatedProvider.passwordResetExpiresAt).toBeInstanceOf(Date);
    expect(updatedProvider.passwordResetExpiresAt.getTime()).toBeGreaterThan(
      Date.now()
    );
  });

  test("should reject an invalid email input", async () => {
    const response = await request(app)
      .post("/api/auth/forgot-password")
      .send({
        email: "",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should return a generic response for an unknown email", async () => {
    const { email } = getTestDetails();

    const response = await request(app)
      .post("/api/auth/forgot-password")
      .send({
        email,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test("should reset password successfully with a valid token", async () => {
    const provider = await createExistingProvider();

    const tokenHash = crypto
      .createHash("sha256")
      .update(testResetToken)
      .digest("hex");

    provider.passwordResetTokenHash = tokenHash;
    provider.passwordResetExpiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await provider.save();

    const response = await request(app)
      .post("/api/auth/reset-password")
      .send({
        token: testResetToken,
        newPassword: "NewPass@123",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const updatedProvider = await Provider.findById(provider._id)
      .select("+passwordHash +passwordResetTokenHash");

    expect(
      await bcrypt.compare("NewPass@123", updatedProvider.passwordHash)
    ).toBe(true);

    expect(updatedProvider.passwordResetTokenHash).toBeNull();
    expect(updatedProvider.passwordResetExpiresAt).toBeNull();
    expect(updatedProvider.failedLoginAttempts).toBe(0);
    expect(updatedProvider.loginLockedUntil).toBeNull();
  });

  test("should reject an invalid reset token", async () => {
    const response = await request(app)
      .post("/api/auth/reset-password")
      .send({
        token: "invalid-token",
        newPassword: "NewPass@123",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject an expired reset token", async () => {
    const provider = await createExistingProvider();

    provider.passwordResetTokenHash = crypto
      .createHash("sha256")
      .update(testResetToken)
      .digest("hex");

    provider.passwordResetExpiresAt = new Date(Date.now() - 1000);

    await provider.save();

    const response = await request(app)
      .post("/api/auth/reset-password")
      .send({
        token: testResetToken,
        newPassword: "NewPass@123",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Password reset token is invalid or expired."
    );
  });

  test("should reject reusing an already-used reset token", async () => {
    const provider = await createExistingProvider();

    provider.passwordResetTokenHash = crypto
      .createHash("sha256")
      .update(testResetToken)
      .digest("hex");

    provider.passwordResetExpiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await provider.save();

    const firstResponse = await request(app)
      .post("/api/auth/reset-password")
      .send({
        token: testResetToken,
        newPassword: "NewPass@123",
      });

    expect(firstResponse.statusCode).toBe(200);

    const secondResponse = await request(app)
      .post("/api/auth/reset-password")
      .send({
        token: testResetToken,
        newPassword: "AnotherPass@123",
      });

    expect(secondResponse.statusCode).toBe(400);
  });

  // JWT INVALIDATION TESTS

  test("should reject the old JWT after password reset", async () => {
    const provider = await createExistingProvider();

    // Login and get the old JWT
    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({
        email: provider.email,
        password: "TestPass@123",
      });

    expect(loginResponse.statusCode).toBe(200);

    const oldToken = loginResponse.body.token;

    // Prepare password reset token
    provider.passwordResetTokenHash = crypto
      .createHash("sha256")
      .update(testResetToken)
      .digest("hex");

    provider.passwordResetExpiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await provider.save();

    // Reset password
    const resetResponse = await request(app)
      .post("/api/auth/reset-password")
      .send({
        token: testResetToken,
        newPassword: "NewPass@123",
      });

    expect(resetResponse.statusCode).toBe(200);

    // Old JWT must no longer work
    const profileResponse = await request(app)
      .get("/api/providers/me")
      .set("Authorization", `Bearer ${oldToken}`);

    expect(profileResponse.statusCode).toBe(401);
    expect(profileResponse.body.message).toBe(
      "Your session has expired. Please login again."
    );
  });

  test("should accept a new JWT after password reset and login", async () => {
    const provider = await createExistingProvider();

    // Prepare password reset token
    provider.passwordResetTokenHash = crypto
      .createHash("sha256")
      .update(testResetToken)
      .digest("hex");

    provider.passwordResetExpiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await provider.save();

    // Reset password
    const resetResponse = await request(app)
      .post("/api/auth/reset-password")
      .send({
        token: testResetToken,
        newPassword: "NewPass@123",
      });

    expect(resetResponse.statusCode).toBe(200);

    // Login with the new password
    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({
        email: provider.email,
        password: "NewPass@123",
      });

    expect(loginResponse.statusCode).toBe(200);

    const newToken = loginResponse.body.token;

    // New JWT must work
    const profileResponse = await request(app)
      .get("/api/providers/me")
      .set("Authorization", `Bearer ${newToken}`);

    expect(profileResponse.statusCode).toBe(200);
    expect(profileResponse.body.success).toBe(true);
    expect(profileResponse.body.provider.email).toBe(provider.email);
  });
});

// AUTHENTICATION RATE LIMIT TESTS

describe("Authentication Rate Limiting", () => {
  test("should block the sixth login request from the same IP", async () => {
    const existingProvider = await createExistingProvider();

    const originalEnvironment = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";

    try {
      // First five login requests should be allowed
      for (let attempt = 1; attempt <= 5; attempt++) {
        const response = await request(app)
          .post("/api/auth/login")
          .send({
            email: existingProvider.email,
            password: "TestPass@123",
          });

        expect(response.statusCode).toBe(200);
      }

      // Sixth request should be blocked
      const blockedResponse = await request(app)
        .post("/api/auth/login")
        .send({
          email: existingProvider.email,
          password: "TestPass@123",
        });

      expect(blockedResponse.statusCode).toBe(429);
      expect(blockedResponse.body.success).toBe(false);
      expect(blockedResponse.body.message).toBe(
        "Too many login attempts. Please try again after 15 minutes."
      );
    } finally {
      if (originalEnvironment === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = originalEnvironment;
      }
    }
  });

  test("should block the sixth forgot-password request from the same IP", async () => {
    const { email } = getTestDetails();

    const originalEnvironment = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";

    try {
      // First five requests should be allowed
      for (let attempt = 1; attempt <= 5; attempt++) {
        const response = await request(app)
          .post("/api/auth/forgot-password")
          .send({ email });

        expect(response.statusCode).toBe(200);
      }

      // Sixth request should be blocked
      const blockedResponse = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email });

      expect(blockedResponse.statusCode).toBe(429);
      expect(blockedResponse.body.success).toBe(false);
      expect(blockedResponse.body.message).toBe(
        "Too many password reset requests. Please try again after 15 minutes."
      );
    } finally {
      if (originalEnvironment === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = originalEnvironment;
      }
    }
  });
});
