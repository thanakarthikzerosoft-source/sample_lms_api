import { z } from "zod";

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80, "Name must be 80 characters or fewer."),
  headline: z.string().trim().max(120, "Headline must be 120 characters or fewer.").optional(),
  bio: z.string().trim().max(500, "Bio must be 500 characters or fewer.").optional(),
  avatarUrl: z
    .union([
      z.literal(""),
      z.string().trim().url("Enter a valid image URL.").max(500, "Avatar URL must be 500 characters or fewer."),
    ])
    .optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password.").max(72),
  newPassword: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(72, "Password must be 72 characters or fewer."),
});
