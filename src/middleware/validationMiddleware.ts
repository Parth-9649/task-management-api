import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import {AppError} from "../utils/appError";

export function validate(
    schema: z.ZodType,
    source: "body" | "params" = "body"
) {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            return next(
                new AppError(
                    400,
                    result.error.issues
                        .map(issue => issue.message)
                        .join(", ")
                )
            );
        }

        req[source] = result.data;
        next();
    };
}