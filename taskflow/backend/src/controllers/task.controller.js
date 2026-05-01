import { prisma } from "../utils/prisma.js";
import { sendError, sendSuccess } from "../utils/response.utils.js";

const taskInclude = {
  assignee: { select: { id: true, name: true, email: true } },
  createdBy: { select: { id: true, name: true, email: true } },
  project: { select: { id: true, name: true } }
};

export const listTasks = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.projectId) where.projectId = req.query.projectId;
    if (req.query.status) where.status = req.query.status;
    if (req.query.assigneeId) where.assigneeId = req.query.assigneeId;

    if (req.user.role !== "ADMIN") {
      where.project = { members: { some: { userId: req.user.id } } };
    }

    const tasks = await prisma.task.findMany({ where, include: taskInclude, orderBy: { updatedAt: "desc" } });
    return sendSuccess(res, tasks, "Tasks fetched");
  } catch (error) {
    return next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { dueDate } = req.body;
    if (dueDate && new Date(dueDate) < new Date()) return sendError(res, "Due date cannot be in the past", [], 400);

    const task = await prisma.task.create({
      data: {
        ...req.body,
        dueDate: dueDate ? new Date(dueDate) : null,
        createdById: req.user.id
      },
      include: taskInclude
    });
    return sendSuccess(res, task, "Task created", 201);
  } catch (error) {
    return next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.id }, include: taskInclude });
    if (!task) return sendError(res, "Task not found", [], 404);

    if (req.user.role !== "ADMIN") {
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: task.projectId, userId: req.user.id } }
      });
      if (!member) return sendError(res, "Forbidden", [], 403);
    }

    return sendSuccess(res, task, "Task fetched");
  } catch (error) {
    return next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const existing = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!existing) return sendError(res, "Task not found", [], 404);

    let payload = { ...req.body };
    if (req.user.role !== "ADMIN") {
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: existing.projectId, userId: req.user.id } }
      });
      if (!member) return sendError(res, "Forbidden", [], 403);
      if (member.role !== "ADMIN") payload = { status: req.body.status };
    }

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...payload,
        dueDate: payload.dueDate ? new Date(payload.dueDate) : payload.dueDate
      },
      include: taskInclude
    });
    return sendSuccess(res, task, "Task updated");
  } catch (error) {
    return next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) return sendError(res, "Task not found", [], 404);
    if (req.user.role !== "ADMIN") {
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: task.projectId, userId: req.user.id } }
      });
      if (!member || member.role !== "ADMIN") return sendError(res, "Forbidden", [], 403);
    }
    await prisma.task.delete({ where: { id: req.params.id } });
    return sendSuccess(res, {}, "Task deleted");
  } catch (error) {
    return next(error);
  }
};
