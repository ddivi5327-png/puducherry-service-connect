
const request = require("supertest");
const app = require("../src/app");

describe("Areas API", () => {
  test("should return all active areas", async () => {
    const response = await request(app).get("/api/areas");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.areas).toBeInstanceOf(Array);
    expect(response.body.total).toBeGreaterThan(0);
  });
});
