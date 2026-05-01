import { prisma } from "../utils/prisma.js";
import { sendError } from "../utils/response.utils.js";

export const requireGlobalAdmin = (req, res, next) => {
  if (req.user.role !== "ADMIN") {
    return sendError(res, "Forbidden", [], 403);
  }
  return next();
};

const resolveProjectId = (req) => req.params.id || req.params.projectId || req.body.projectId || req.query.projectId;

export const isProjectMember = async (req, res, next) => {
  try {
    if (req.user.role === "ADMIN") return next();

    const projectId = resolveProjectId(req);
    if (!projectId) return sendError(res, "Project ID is required", [], 400);

    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });

    if (!member) return sendError(res, "Forbidden", [], 403);

    req.projectMembership = member;
    return next();
  } catch (error) {
    return next(error);
  }
};

export const isProjectAdmin = async (req, res, next) => {
  try {
    if (req.user.role === "ADMIN") return next();

    const projectId = resolveProjectId(req);
    if (!projectId) return sendError(res, "Project ID is required", [], 400);

    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });

    if (!member || member.role !== "ADMIN") {
      return sendError(res, "Forbidden", [], 403);
    }

    req.projectMembership = member;
    return next();
  } catch (error) {
    return next(error);
  }
};
