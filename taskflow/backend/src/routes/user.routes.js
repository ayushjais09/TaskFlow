import { Router } from "express";
import { listUsers, updateUserRole } from "../controllers/user.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireGlobalAdmin } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { updateUserRoleSchema } from "../schemas/user.schema.js";

const router = Router();

router.use(authenticate, requireGlobalAdmin);
router.get("/", listUsers);
router.put("/:id/role", validate(updateUserRoleSchema), updateUserRole);

export default router;
