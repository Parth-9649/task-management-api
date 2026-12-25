import express from "express";
import userRoutes from "./routes/userRoutes";
import { errorMiddleware } from "./middleware/errorMiddleware";
import authRouter from "./routes/authRoutes";
import taskRouter from "./routes/taskRoutes";
import { AppError } from "./utils/appError";
import swaggerUi from "swagger-ui-express";
import { swaggerDocument } from "../src/docs/openapi";

const app = express();

// Parse incoming JSON with a size limit
app.use(express.json({ limit: "10kb" }));

// Log every incoming request
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend API is running"
    });
});

// API routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRouter);

// Swagger API documentation
app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);

// Handle unknown routes
app.use((req, res, next) => {
    next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`));
});

// Centralized error handling (must remain last)
app.use(errorMiddleware);

export default app;