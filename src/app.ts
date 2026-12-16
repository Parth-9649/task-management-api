import express from "express";
import userRoutes from "./routes/userRoutes";
import { errorMiddleware } from "./middleware/errorMiddleware";

const app = express();

app.use(express.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.get("/", (req, res) => {
    res.send("Hello from Express!");
});

app.use("/users", userRoutes);
app.use(errorMiddleware);

export default app;