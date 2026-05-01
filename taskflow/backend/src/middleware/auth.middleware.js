import { verifyAccessToken } from "../utils/jwt.utils.js";
import { sendError } from "../utils/response.utils.js";
import { prisma } from "../utils/prisma.js";

export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return sendError(res, "Unauthorized", [], 401);
    }

    const token = header.split(" ")[1];
    const decoded = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, name: true, role: true }
    });

    if (!user) {
      return sendError(res, "Unauthorized", [], 401);
    }

    req.user = user;
    return next();
  } catch (error) {
    return sendError(res, "Unauthorized", [], 401);
  }
};
