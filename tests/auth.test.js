const request = require("supertest");
const bcrypt = require("bcrypt");
const prisma = require("../dist/config/prisma").default;

describe("Authentication API", () => {
    const testUser = {
        name: "Test User",
        age: 21,
        course: "Information Technology",
        email: "auth.test@example.com",
        password: "TestPassword123"
    };

    afterAll(async () => {
        await prisma.user.deleteMany({
            where: {
                email: testUser.email
            }
        });

        await prisma.$disconnect();
    });

    describe("POST /api/auth/register", () => {
        test("should register a new user", async () => {
            const response = await request(require("../dist/app").default)
                .post("/api/auth/register")
                .send(testUser);

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.email).toBe(testUser.email);
            expect(response.body.data).not.toHaveProperty("passwordHash");
            expect(response.body.data).not.toHaveProperty("password");
        });

        test("should reject duplicate email registration", async () => {
            const response = await request(require("../dist/app").default)
                .post("/api/auth/register")
                .send(testUser);

            expect(response.status).toBe(409);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe("Email already registered");
        });

        test("should reject invalid registration data", async () => {
            const response = await request(require("../dist/app").default)
                .post("/api/auth/register")
                .send({
                    ...testUser,
                    age: 10
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        test("should reject extra fields such as role", async () => {
            const response = await request(require("../dist/app").default)
                .post("/api/auth/register")
                .send({
                    ...testUser,
                    role: "ADMIN"
                });

            expect(response.status).toBe(400);
        });

        test("should store the password as a bcrypt hash", async () => {
            const user = await prisma.user.findUnique({
                where: {
                    email: testUser.email
                }
            });

            expect(user).not.toBeNull();
            expect(user.passwordHash).not.toBe(testUser.password);

            const isValid = await bcrypt.compare(
                testUser.password,
                user.passwordHash
            );

            expect(isValid).toBe(true);
        });
    });

    describe("POST /api/auth/login", () => {
        test("should login with correct credentials", async () => {
            const response = await request(require("../dist/app").default)
                .post("/api/auth/login")
                .send({
                    email: testUser.email,
                    password: testUser.password
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.token).toBeDefined();
        });

        test("should reject an incorrect password", async () => {
            const response = await request(require("../dist/app").default)
                .post("/api/auth/login")
                .send({
                    email: testUser.email,
                    password: "WrongPassword123"
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

        test("should reject an unregistered email", async () => {
            const response = await request(require("../dist/app").default)
                .post("/api/auth/login")
                .send({
                    email: "unknown@example.com",
                    password: "TestPassword123"
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });
    });
});