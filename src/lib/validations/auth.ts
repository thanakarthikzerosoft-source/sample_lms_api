import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80, "Name must be 80 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Use at least 8 characters.").max(72, "Password must be 72 characters or fewer."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Enter your password.").max(72),
  adminOnly: z.boolean().optional(),
});

export const emailSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254).transform((value) => value.toLowerCase()),
});

export const passwordResetSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "Use at least 8 characters.").max(72, "Password must be 72 characters or fewer."),
});

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
