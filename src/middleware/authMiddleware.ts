import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";
import jwt, { JwtPayload } from "jsonwebtoken";
import { AppError } from "../utils/appError";
import prisma from "../config/prisma";

interface AuthTokenPayload extends JwtPayload {
    userId: number;
}

export async function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !/^Bearer \S+$/i.test(authHeader)) {
        return next(new AppError(401, "Authentication required"));
    }

    const token = authHeader.split(/\s+/)[1];

    try {
        const decoded = jwt.verify(
            token,
            env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        if (
            typeof decoded === "string" ||
            !Number.isInteger(decoded.userId) ||
            decoded.userId <= 0
        ) {
            return next(new AppError(401, "Invalid token"));
        }

        const user = await prisma.user.findUnique({
            where: {
                id: decoded.userId
            },
            select: {
                id: true,
                role: true
            }
        });

        if (!user) {
            return next(new AppError(401, "User no longer exists"));
        }

        if (user.role !== "USER" && user.role !== "ADMIN") {
            return next(new AppError(403, "Invalid user role"));
        }

        req.userId = user.id;
        req.userRole = user.role;

        return next();

    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return next(new AppError(401, "Invalid or expired token"));
        }

        return next(error);
    }
}