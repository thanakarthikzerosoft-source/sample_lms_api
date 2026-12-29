import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import {
  createOpaqueToken,
  hashToken,
  isValidPasswordLength,
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  sessionCookieOptions,
} from "@/server/auth/session";
import { loginSchema, readJson } from "@/lib/validations/auth";
import { prisma } from "@/server/db";
import { sendVerificationEmail } from "@/server/email";

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check your details." }, { status: 400 });
  }

  const { email, password, adminOnly } = parsed.data;
  if (!isValidPasswordLength(password)) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive || !(await compare(password, user.passwordHash))) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  if (adminOnly && user.role !== "ADMIN") {
    return NextResponse.json({ error: "This account does not have admin access." }, { status: 403 });
  }

  if (!user.emailVerifiedAt) {
    const token = createOpaqueToken();
    await prisma.$transaction([
      prisma.authToken.deleteMany({ where: { userId: user.id, purpose: "EMAIL_VERIFICATION" } }),
      prisma.authToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          purpose: "EMAIL_VERIFICATION",
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    try {
      await sendVerificationEmail(user.email, user.name, token);
    } catch (error) {
      console.error("Verification email resend failed:", error);
      return NextResponse.json({ error: "Your email is not confirmed, and we could not send a new confirmation email. Please try again later." }, { status: 503 });
    }
    return NextResponse.json({ error: "Your email is not confirmed. We sent you a fresh confirmation link." }, { status: 403 });
  }

  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  await prisma.session.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt },
  });

  const response = NextResponse.json({ message: "Signed in successfully." });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  return response;
}
