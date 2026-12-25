import prisma from "../config/prisma";
import {AppError} from "../utils/appError";
import { TaskInput, UpdateTaskInput } from "../types/taskTypes";

// CREATE task
export async function createTask(userId: number, task: TaskInput) {
    return await prisma.task.create({
        data: {
            title: task.title,
            description: task.description,
            user: {
                connect: { id: userId }
            }
        }
    });
}

// GET all tasks belonging to a user
export async function getUserTasks(userId: number) {
    return await prisma.task.findMany({
        where: { userId }
    });
}

// UPDATE a task belonging to a user
export async function updateTask(
    userId: number,
    taskId: number,
    data: UpdateTaskInput
) {
    const result = await prisma.task.updateMany({
        where: {
            id: taskId,
            userId
        },
        data
    });

    if (result.count === 0) {
        throw new AppError(404, "Task not found");
    }

    return prisma.task.findUnique({
        where: { id: taskId }
    });
}

// DELETE a task belonging to a user
export async function deleteTask(userId: number, taskId: number) {
    const result = await prisma.task.deleteMany({
        where: {
            id: taskId,
            userId
        }
    });

    if (result.count === 0) {
        throw new AppError(404,"Task not found");
    }

    return { message: "Task deleted successfully" };
}