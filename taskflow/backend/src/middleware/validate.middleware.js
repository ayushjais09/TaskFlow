import { ZodError } from "zod";
import { sendError } from "../utils/response.utils.js";

export const validate = (schema, source = "body") => (req, res, next) => {
  try {
    req[source] = schema.parse(req[source]);
    return next();
  } catch (error) {
    if (error instanceof ZodError) {
      return sendError(
        res,
        "Validation failed",
        error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message
        })),
        400
      );
    }
    return next(error);
  }
};
