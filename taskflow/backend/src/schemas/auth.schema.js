import { z } from "zod";

const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

export const registerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().regex(passwordRegex, "Password must contain 8+ chars, an uppercase letter, and a number")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});
