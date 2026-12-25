import { Request, Response, NextFunction } from "express";
import {AppError} from "../utils/appError";

type UserRole = "USER" | "ADMIN";

export function authorize(...allowedRoles: UserRole[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.userRole || !allowedRoles.includes(req.userRole)) {
            return next(
                new AppError(403, "You do not have permission to perform this action")
            );
        }

        next();
    };
}
