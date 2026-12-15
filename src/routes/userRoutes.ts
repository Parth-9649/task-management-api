import { Router } from "express";
import type { Request, Response } from "express";
import pool from "../db";

const router = Router();

interface User {
    id: number;
    name: string;
    age: number;
    course: string;
}

interface UserInput {
    name: string;
    age: number;
    course: string;
}

function getValidUserId(id: string): number | null {
    const userId = Number(id);

    if (!Number.isInteger(userId) || userId <= 0) {
        return null;
    }

    return userId;
}

// GET all users
router.get("/", async (_req: Request, res: Response): Promise<void> => {
    try {
        const result = await pool.query<User>(
            "SELECT * FROM users ORDER BY id"
        );

        res.json(result.rows);
    } catch (error: unknown) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// GET one user
router.get("/:id", async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const userId = getValidUserId(req.params.id);

    if (userId === null) {
        res.status(400).json({ error: "Invalid user ID" });
        return;
    }

    try {
        const result = await pool.query<User>(
            "SELECT * FROM users WHERE id = $1",
            [userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        res.json(result.rows[0]);
    } catch (error: unknown) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// CREATE a user
router.post("/", async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, age, course } = req.body as UserInput;

        if (
            typeof name !== "string" ||
            name.trim() === "" ||
            !Number.isInteger(age) ||
            age <= 0 ||
            typeof course !== "string" ||
            course.trim() === ""
        ) {
            res.status(400).json({ error: "Invalid user data" });
            return;
        }

        const result = await pool.query<User>(
            "INSERT INTO users (name, age, course) VALUES ($1, $2, $3) RETURNING *",
            [name, age, course]
        );

        res.status(201).json(result.rows[0]);
    } catch (error: unknown) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// UPDATE a user
router.put("/:id", async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const userId = getValidUserId(req.params.id);

    if (userId === null) {
        res.status(400).json({ error: "Invalid user ID" });
        return;
    }

    try {
        const { name, age, course } = req.body as UserInput;

        if (
            typeof name !== "string" ||
            name.trim() === "" ||
            !Number.isInteger(age) ||
            age <= 0 ||
            typeof course !== "string" ||
            course.trim() === ""
        ) {
            res.status(400).json({ error: "Invalid user data" });
            return;
        }

        const result = await pool.query<User>(
            "UPDATE users SET name = $1, age = $2, course = $3 WHERE id = $4 RETURNING *",
            [name, age, course, userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        res.json(result.rows[0]);
    } catch (error: unknown) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// DELETE a user
router.delete("/:id", async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const userId = getValidUserId(req.params.id);

    if (userId === null) {
        res.status(400).json({ error: "Invalid user ID" });
        return;
    }

    try {
        const result = await pool.query<User>(
            "DELETE FROM users WHERE id = $1 RETURNING *",
            [userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        res.json({ message: "User deleted successfully" });
    } catch (error: unknown) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default router;