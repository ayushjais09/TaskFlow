import bcrypt from "bcryptjs";
import { prisma } from "../utils/prisma.js";
import { generateAccessToken } from "../utils/jwt.utils.js";
import { sendError, sendSuccess } from "../utils/response.utils.js";

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return sendError(res, "Email already in use", [], 409);

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });

    const token = generateAccessToken({ id: user.id, role: user.role });
    return sendSuccess(res, { user, token }, "Registered successfully", 201);
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return sendError(res, "Invalid credentials", [], 401);

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return sendError(res, "Invalid credentials", [], 401);

    const token = generateAccessToken({ id: user.id, role: user.role });
    return sendSuccess(
      res,
      {
        user: { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt },
        token
      },
      "Login successful"
    );
  } catch (error) {
    return next(error);
  }
};

export const me = async (req, res, next) => {
  try {
    return sendSuccess(res, req.user, "User fetched");
  } catch (error) {
    return next(error);
  }
};
