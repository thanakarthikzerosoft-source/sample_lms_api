import { NextResponse } from "next/server";
import { createOpaqueToken, hashToken } from "@/server/auth/session";
import { emailSchema, readJson } from "@/lib/validations/auth";
import { prisma } from "@/server/db";
import { sendPasswordResetEmail } from "@/server/email";

const genericMessage = "If an account exists for that email, a password reset link is on its way.";

export async function POST(request: Request) {
  const parsed = emailSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Enter a valid email address." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, name: true, email: true, emailVerifiedAt: true },
  });
  if (!user || !user.emailVerifiedAt) {
    return NextResponse.json({ message: genericMessage });
  }

  const token = createOpaqueToken();
  await prisma.$transaction([
    prisma.authToken.deleteMany({ where: { userId: user.id, purpose: "PASSWORD_RESET" } }),
    prisma.authToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        purpose: "PASSWORD_RESET",
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    }),
  ]);

  try {
    await sendPasswordResetEmail(user.email, user.name, token);
  } catch (error) {
    console.error("Password reset email delivery failed:", error);
  }
  return NextResponse.json({ message: genericMessage });
}
