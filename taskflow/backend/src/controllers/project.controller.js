import { prisma } from "../utils/prisma.js";
import { sendError, sendSuccess } from "../utils/response.utils.js";

const projectInclude = {
  owner: { select: { id: true, name: true, email: true } },
  members: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
  tasks: true
};

export const listProjects = async (req, res, next) => {
  try {
    const where = req.user.role === "ADMIN" ? {} : { members: { some: { userId: req.user.id } } };
    const projects = await prisma.project.findMany({ where, include: projectInclude, orderBy: { updatedAt: "desc" } });
    return sendSuccess(res, projects, "Projects fetched");
  } catch (error) {
    return next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    if (req.user.role !== "ADMIN") return sendError(res, "Forbidden", [], 403);
    const { name, description } = req.body;
    const project = await prisma.project.create({
      data: {
        name,
        description,
        ownerId: req.user.id,
        members: { create: { userId: req.user.id, role: "ADMIN" } }
      },
      include: projectInclude
    });
    return sendSuccess(res, project, "Project created", 201);
  } catch (error) {
    return next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await prisma.project.findUnique({ where: { id: req.params.id }, include: projectInclude });
    if (!project) return sendError(res, "Project not found", [], 404);
    return sendSuccess(res, project, "Project fetched");
  } catch (error) {
    return next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: req.body,
      include: projectInclude
    });
    return sendSuccess(res, project, "Project updated");
  } catch (error) {
    return next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } });
    return sendSuccess(res, {}, "Project deleted");
  } catch (error) {
    return next(error);
  }
};

export const addMember = async (req, res, next) => {
  try {
    const { userId, role = "MEMBER" } = req.body;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return sendError(res, "User not found", [], 404);

    const member = await prisma.projectMember.upsert({
      where: { projectId_userId: { projectId: req.params.id, userId } },
      update: { role },
      create: { projectId: req.params.id, userId, role }
    });
    return sendSuccess(res, member, "Member added");
  } catch (error) {
    return next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    await prisma.projectMember.delete({
      where: { projectId_userId: { projectId: req.params.id, userId: req.params.userId } }
    });
    return sendSuccess(res, {}, "Member removed");
  } catch (error) {
    return next(error);
  }
};
