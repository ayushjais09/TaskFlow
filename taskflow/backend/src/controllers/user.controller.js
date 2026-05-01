import { prisma } from "../utils/prisma.js";
import { sendError, sendSuccess } from "../utils/response.utils.js";

export const listUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" }
    });
    return sendSuccess(res, users, "Users fetched");
  } catch (error) {
    return next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return sendError(res, "User not found", [], 404);

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { role },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    return sendSuccess(res, updated, "User role updated");
  } catch (error) {
    return next(error);
  }
};
