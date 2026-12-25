import { Router } from "express";

import {
    getAllUsers,
    getUserById,
    addUser,
    updateUserById,
    deleteUserById
} from "../controllers/userControllers";

import { authenticate } from "../middleware/authMiddleware";
import { authorize } from "../middleware/authorizationMiddleware";

const router = Router();

// All user management routes require ADMIN access
router.use(authenticate, authorize("ADMIN"));

// CREATE a user
router.post("/", addUser);

// UPDATE a user
router.put("/:id", updateUserById);

// DELETE a user
router.delete("/:id", deleteUserById);

// GET all users
router.get("/", getAllUsers);

// GET one user
router.get("/:id", getUserById);

export default router;