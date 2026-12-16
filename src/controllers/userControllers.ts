import type { Request, Response } from "express";
import { AppError } from "../utils/appError";
import {
    fetchAllUsers,
    fetchUserById,
    createUser,
    updateUser,
    deleteUser
} from "../services/userServices";


export async function getAllUsers(
    req: Request,
    res: Response
): Promise<void> {
    const users = await fetchAllUsers();
    res.status(200).json(users);
}


export async function getUserById(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
}
    const user = await fetchUserById(userId);

    if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
    }

    res.status(200).json(user);
}


export async function addUser(
    req: Request,
    res: Response
): Promise<void> {
    const { name, age, course } = req.body;
    if (
    typeof name !== "string" ||
    name.trim() === "" ||
    !Number.isInteger(age) ||
    age <= 0 ||
    typeof course !== "string" ||
    course.trim() === ""
) {
    throw new AppError(400, "Invalid user data");
}
    const user = await createUser({ name, age, course });
    res.status(201).json(user);
}

export async function updateUserById(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    const userId = Number(req.params.id);

   if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
}

    const { name, age, course } = req.body;

    if (
    typeof name !== "string" ||
    name.trim() === "" ||
    !Number.isInteger(age) ||
    age <= 0 ||
    typeof course !== "string" ||
    course.trim() === ""
) {
    throw new AppError(400, "Invalid user data");
}
    const user = await updateUser(userId, { name, age, course });

    if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
    }

    res.status(200).json(user);
}


export async function deleteUserById(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
    throw new AppError(400, "Invalid user ID");
}

    const deleted = await deleteUser(userId);

    if (!deleted) {
    throw new AppError(404, "User not found");
}
    res.status(200).json({
        message: "User deleted successfully"
    });
}