const request = require("supertest");
const app = require("../dist/app").default;

describe("Express Application", () => {
    test("GET / should return a successful health check", async () => {
        const response = await request(app).get("/");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            success: true,
            message: "Backend API is running"
        });
    });

    test("Unknown routes should return 404", async () => {
        const response = await request(app).get("/api/unknown");

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toContain("Route GET /api/unknown not found");
    });
});