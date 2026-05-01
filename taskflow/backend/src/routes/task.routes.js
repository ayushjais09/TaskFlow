import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask
} from "../controllers/task.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { isProjectAdmin } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createTaskSchema, taskQuerySchema, updateTaskSchema } from "../schemas/task.schema.js";

const router = Router();

router.use(authenticate);
router.get("/", validate(taskQuerySchema, "query"), listTasks);
router.post("/", validate(createTaskSchema), (req, res, next) => {
  req.params.projectId = req.body.projectId;
  return next();
}, isProjectAdmin, createTask);
router.get("/:id", getTaskById);
router.put("/:id", validate(updateTaskSchema), updateTask);
router.delete("/:id", deleteTask);

export default router;
