const request = require("supertest");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = require("../dist/app").default;
const prisma = require("../dist/config/prisma").default;

describe("Task API", () => {

    let user;
    let userB;
    let token;
    let tokenB;
    let taskId;
    let userBTaskId;

    beforeAll(async () => {
        const hashedPassword = await bcrypt.hash("TestPassword123", 12);

        // Create User A
        user = await prisma.user.create({
            data: {
                name: "Task Test User",
                age: 21,
                course: "Information Technology",
                email: "task.test@example.com",
                passwordHash: hashedPassword,
                role: "USER"
            }
        });

        // Create User B
        userB = await prisma.user.create({
            data: {
                name: "Second Test User",
                age: 22,
                course: "Computer Engineering",
                email: "task.test.second@example.com",
                passwordHash: hashedPassword,
                role: "USER"
            }
        });

        // Generate JWT for User A
        token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // Generate JWT for User B
        tokenB = jwt.sign(
            { userId: userB.id, role: userB.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        // Create a task belonging to User B
        const userBTask = await prisma.task.create({
            data: {
                title: "User B private task",
                description: "This task belongs to User B",
                userId: userB.id
            }
        });

        userBTaskId = userBTask.id;
    });

    // CREATE TASK TESTS
    describe("POST /api/tasks", () => {

        test("should create a task successfully", async () => {
            const response = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    title: "Complete backend testing",
                    description: "Write integration tests using Jest and Supertest"
                });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.title).toBe("Complete backend testing");
            expect(response.body.data.userId).toBe(user.id);

            taskId = response.body.data.id;
        });

        test("should reject a task without a title", async () => {
            const response = await request(app)
                .post("/api/tasks")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    description: "A task without a title"
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        test("should reject requests without authentication", async () => {
            const response = await request(app)
                .post("/api/tasks")
                .send({
                    title: "Unauthorized task"
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

    });

    // GET TASK TESTS
    describe("GET /api/tasks", () => {

        test("should fetch tasks belonging to the authenticated user", async () => {
            const response = await request(app)
                .get("/api/tasks")
                .set("Authorization", `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);

            response.body.data.forEach(task => {
                expect(task.userId).toBe(user.id);
            });
        });

        test("should reject requests without authentication", async () => {
            const response = await request(app)
                .get("/api/tasks");

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

    });

    // UPDATE TASK TESTS
    describe("PUT /api/tasks/:id", () => {

        test("should update a task successfully", async () => {
            const response = await request(app)
                .put(`/api/tasks/${taskId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({
                    title: "Updated backend testing task"
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.title).toBe("Updated backend testing task");
        });

        test("should update task completion status", async () => {
            const response = await request(app)
                .put(`/api/tasks/${taskId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({
                    completed: true
                });

            expect(response.status).toBe(200);
            expect(response.body.data.completed).toBe(true);
        });

        test("should reject an empty update request", async () => {
            const response = await request(app)
                .put(`/api/tasks/${taskId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({});

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        test("should reject an invalid task ID", async () => {
            const response = await request(app)
                .put("/api/tasks/abc")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    title: "Invalid task"
                });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        test("should reject requests without authentication", async () => {
            const response = await request(app)
                .put(`/api/tasks/${taskId}`)
                .send({
                    title: "Unauthorized update"
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

    });

    // DELETE TASK TESTS
    describe("DELETE /api/tasks/:id", () => {

        test("should delete a task successfully", async () => {
            const response = await request(app)
                .delete(`/api/tasks/${taskId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe("Task deleted successfully");

            const deletedTask = await prisma.task.findUnique({
                where: { id: taskId }
            });

            expect(deletedTask).toBeNull();
        });

        test("should reject deletion of a nonexistent task", async () => {
            const response = await request(app)
                .delete("/api/tasks/999999")
                .set("Authorization", `Bearer ${token}`);

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
        });

        test("should reject an invalid task ID", async () => {
            const response = await request(app)
                .delete("/api/tasks/abc")
                .set("Authorization", `Bearer ${token}`);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        test("should reject requests without authentication", async () => {
            const response = await request(app)
                .delete(`/api/tasks/${taskId}`);

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

    });

    // CROSS-USER OWNERSHIP TESTS
    describe("Task ownership protection", () => {

        test("User A should not see User B's tasks", async () => {
            const response = await request(app)
                .get("/api/tasks")
                .set("Authorization", `Bearer ${token}`);

            expect(response.status).toBe(200);

            const userBTask = response.body.data.find(
                task => task.id === userBTaskId
            );

            expect(userBTask).toBeUndefined();
        });

        test("User B should be able to access their own tasks", async () => {
            const response = await request(app)
                .get("/api/tasks")
                .set("Authorization", `Bearer ${tokenB}`);

            expect(response.status).toBe(200);

            const userBTask = response.body.data.find(
                task => task.id === userBTaskId
            );

            expect(userBTask).toBeDefined();
        });

        test("User A should not be able to update User B's task", async () => {
            const response = await request(app)
                .put(`/api/tasks/${userBTaskId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({
                    title: "Unauthorized modification"
                });

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);

            const unchangedTask = await prisma.task.findUnique({
                where: { id: userBTaskId }
            });

            expect(unchangedTask.title).toBe("User B private task");
        });

        test("User A should not be able to delete User B's task", async () => {
            const response = await request(app)
                .delete(`/api/tasks/${userBTaskId}`)
                .set("Authorization", `Bearer ${token}`);

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);

            const existingTask = await prisma.task.findUnique({
                where: { id: userBTaskId }
            });

            expect(existingTask).not.toBeNull();
        });

    });

    afterAll(async () => {
        await prisma.user.deleteMany({
            where: {
                email: {
                    in: [
                        "task.test@example.com",
                        "task.test.second@example.com"
                    ]
                }
            }
        });

        await prisma.$disconnect();
    });

});