import { Router } from "express";

import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
} from "../controllers/taskController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

export const taskRouter = Router();

taskRouter.use(requireAuth);
taskRouter.post("/", createTask);
taskRouter.get("/", listTasks);
taskRouter.get("/:id", getTaskById);
taskRouter.patch("/:id", updateTask);
taskRouter.delete("/:id", deleteTask);
