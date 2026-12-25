import { z } from "zod";

// CREATE TASK
export const createTaskSchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(255),
    description: z.string().trim().max(2000).optional()
}).strict();

// UPDATE TASK
export const updateTaskSchema = z.object({
    title: z.string().trim().min(1).max(255).optional(),
    description: z.string().trim().max(2000).optional(),
    completed: z.boolean().optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    {
        message: "At least one field must be provided"
    }
);

// TASK ID
export const taskIdSchema = z.object({
    id: z.coerce.number().int().positive()
}).strict();