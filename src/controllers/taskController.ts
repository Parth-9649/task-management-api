import { Request, Response } from "express";
import {
    createTask,
    getUserTasks,
    updateTask,
    deleteTask
} from "../services/taskService";

// CREATE task
export async function addTask(req: Request, res: Response) {
    const task = await createTask(req.userId!, req.body);

    res.status(201).json({
        success: true,
        data: task
    });
}

// GET user's tasks
export async function getTasks(req: Request, res: Response) {
    const tasks = await getUserTasks(req.userId!);

    res.status(200).json({
        success: true,
        data: tasks
    });
}

// UPDATE task
export async function editTask(req: Request, res: Response) {
    const taskId = Number(req.params.id);

    const task = await updateTask(req.userId!, taskId, req.body);

    res.status(200).json({
        success: true,
        data: task
    });
}

// DELETE task
export async function removeTask(req: Request, res: Response) {
    const taskId = Number(req.params.id);

    const result = await deleteTask(req.userId!, taskId);

    res.status(200).json({
        success: true,
        ...result
    });
}
