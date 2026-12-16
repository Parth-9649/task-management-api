import { Router } from "express";
import type { Request, Response } from "express";
import pool from "../config/db";
import { getAllUsers, getUserById } from "../controllers/userControllers";
import { addUser,updateUserById, deleteUserById } from "../controllers/userControllers";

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
router.get("/", getAllUsers);

// GET one user
router.get("/:id", getUserById);

// CREATE a user
router.post("/", addUser);

// UPDATE a user
router.put("/:id", updateUserById);

// DELETE a user
router.delete("/:id", deleteUserById);

    
export default router;