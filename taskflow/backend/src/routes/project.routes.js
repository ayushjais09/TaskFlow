import { Router } from "express";
import {
  addMember,
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  removeMember,
  updateProject
} from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { isProjectAdmin, isProjectMember } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createProjectSchema, projectMemberSchema, updateProjectSchema } from "../schemas/project.schema.js";

const router = Router();

router.use(authenticate);
router.get("/", listProjects);
router.post("/", validate(createProjectSchema), createProject);
router.get("/:id", isProjectMember, getProjectById);
router.put("/:id", isProjectAdmin, validate(updateProjectSchema), updateProject);
router.delete("/:id", isProjectAdmin, deleteProject);
router.post("/:id/members", isProjectAdmin, validate(projectMemberSchema), addMember);
router.delete("/:id/members/:userId", isProjectAdmin, removeMember);

export default router;
