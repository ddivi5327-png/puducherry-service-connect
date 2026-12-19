

const request = require("supertest");
const app = require("../src/app");

describe("Categories API", () => {
  test("should return all active categories", async () => {
    const response = await request(app).get("/api/categories");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.categories).toBeInstanceOf(Array);
    expect(response.body.total).toBeGreaterThan(0);
  });
});
