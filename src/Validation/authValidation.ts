import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(2).max(100),
    age: z.number().int().min(16).max(100),
    course: z.string().trim().min(2).max(100),
    email: z.string().trim().email().transform(value => value.toLowerCase()),
    password: z.string().min(8).max(100)
}).strict();

export const loginSchema = z.object({
    email: z.string().trim().email().transform(value => value.toLowerCase()),
    password: z.string().min(1)
}).strict();