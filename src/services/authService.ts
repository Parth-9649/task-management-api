import prisma from "../config/prisma";
import { env } from "../config/env";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/appError";
import { RegisterInput } from "../types/userTypes";

const SALT_ROUNDS = 12;

export async function registerUser(user: RegisterInput) {
    const { name, age, course, email, password } = user;

    const existingUser = await prisma.user.findUnique({
        where: { email }
    });

    if (existingUser) {
        throw new AppError(409, "Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = await prisma.user.create({
        data: {
            name,
            age,
            course,
            email,
            passwordHash: hashedPassword
        },
        select: {
            id: true,
            name: true,
            age: true,
            course: true,
            email: true
        }
    });

    return newUser;
}

export async function loginUser(email: string, password: string): Promise<{ token: string }> {
    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user || !user.passwordHash) {
        throw new AppError(401, "Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new AppError(401, "Invalid email or password");
    }

    const token = jwt.sign(
        {
            userId: user.id
        },
        env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "1h"
        }
    );

    return { token };
}