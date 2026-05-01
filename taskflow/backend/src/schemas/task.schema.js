import { z } from "zod";

const dueDateSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid ISO date")
  .optional()
  .nullable();

export const createTaskSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().optional().nullable(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  dueDate: dueDateSchema,
  projectId: z.string().min(1),
  assigneeId: z.string().optional().nullable()
});

export const updateTaskSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  dueDate: dueDateSchema,
  assigneeId: z.string().optional().nullable()
});

export const taskQuerySchema = z.object({
  projectId: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  assigneeId: z.string().optional()
});
