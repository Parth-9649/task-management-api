import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError";
import { Prisma } from "../generated/prisma/client";

export function errorMiddleware(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    console.error(error);

    if (res.headersSent) {
        next(error);
        return;
    }

    // Handle custom application errors
    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
        return;
    }

    // Handle known Prisma database errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case "P2002":
                res.status(409).json({
                    success: false,
                    message: "A record with this value already exists"
                });
                return;

            case "P2025":
                res.status(404).json({
                    success: false,
                    message: "Requested record not found"
                });
                return;

            case "P2003":
                res.status(400).json({
                    success: false,
                    message: "Related record constraint failed"
                });
                return;

            default:
                break;
        }
    }

    // Handle database initialization failures
    if (error instanceof Prisma.PrismaClientInitializationError) {
        res.status(503).json({
            success: false,
            message: "Database service unavailable"
        });
        return;
    }

    // Handle malformed JSON
    if (
        error instanceof SyntaxError &&
        "status" in error &&
        error.status === 400
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid JSON payload"
        });
        return;
    }

    // Handle unexpected errors
    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
}