import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware";
import {addTask,getTasks,editTask,removeTask} from "../controllers/taskController";

import { validate } from "../middleware/validationMiddleware";
import {createTaskSchema,updateTaskSchema} from "../Validation/taskValidation";

import { taskIdSchema } from "../Validation/taskValidation";


const taskRouter = Router();

// All task routes require authentication
taskRouter.use(authenticate);

taskRouter.post("/", validate(createTaskSchema), addTask);

taskRouter.get("/", getTasks);

taskRouter.put(
    "/:id",
    validate(taskIdSchema, "params"),
    validate(updateTaskSchema),
    editTask
);

taskRouter.delete(
    "/:id",
    validate(taskIdSchema, "params"),
    removeTask
);

export default taskRouter;