import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/server/db";
import { accountUserSelect } from "@/server/auth/account";

export const SESSION_COOKIE = "lms_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 14;

export function createOpaqueToken() {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Cookie options shared by login and logout.
 *
 * Local development: UI (localhost:3000) and API (localhost:3001) share the
 * same host, so the cookie is sent to both automatically.
 *
 * Production: UI and API should live on subdomains of one site
 * (e.g. app.example.com + api.example.com) and set COOKIE_DOMAIN=".example.com"
 * so the UI server can forward the cookie to the API.
 */
export function sessionCookieOptions(expires?: Date) {
  const sameSite: "lax" | "none" = process.env.COOKIE_SAME_SITE === "none" ? "none" : "lax";
  const domain = process.env.COOKIE_DOMAIN?.trim();

  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite,
    path: "/",
    ...(domain ? { domain } : {}),
    ...(expires ? { expires } : {}),
  };
}

export async function getCurrentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    select: { user: { select: accountUserSelect } },
  });

  return session?.user ?? null;
}

export function isValidPasswordLength(password: string) {
  return Buffer.byteLength(password, "utf8") <= 72;
}
