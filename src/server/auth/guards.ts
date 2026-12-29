import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/session";

/**
 * Use inside server components, layouts, server actions and route handlers
 * whenever a signed-in user is required.
 */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user || !user.isActive) redirect("/login");
  return user;
}

/**
 * Use inside the admin area. Never rely on the UI alone: every admin route
 * handler and server action must also call this (or check `user.role`).
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || !user.isActive) redirect("/login");
  if (user.role !== "ADMIN") redirect("/login");
  return user;
}
