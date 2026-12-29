import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hashToken, SESSION_COOKIE, sessionCookieOptions } from "@/server/auth/session";
import { prisma } from "@/server/db";

export async function POST() {
  const sessionToken = (await cookies()).get(SESSION_COOKIE)?.value;
  if (sessionToken) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(sessionToken) } });
  }

  const response = NextResponse.json({ message: "Signed out." });
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
  return response;
}
