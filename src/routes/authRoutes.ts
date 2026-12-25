import { Router } from "express";
import { register, login } from "../controllers/authController";
import { validate } from "../middleware/validationMiddleware";
import { registerSchema, loginSchema } from "../Validation/authValidation";

const authRouter = Router();

authRouter.post("/register", validate(registerSchema), register);
authRouter.post("/login", validate(loginSchema), login);

export default authRouter;