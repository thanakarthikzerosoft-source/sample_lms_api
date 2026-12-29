import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { hashToken, isValidPasswordLength } from "@/server/auth/session";
import { passwordResetSchema, readJson } from "@/lib/validations/auth";
import { prisma } from "@/server/db";

class ResetTokenAlreadyUsedError extends Error {}

export async function POST(request: Request) {
  const parsed = passwordResetSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check your details." }, { status: 400 });
  }

  const { token, password } = parsed.data;
  if (!isValidPasswordLength(password)) {
    return NextResponse.json({ error: "Password must be 72 bytes or fewer." }, { status: 400 });
  }

  const authToken = await prisma.authToken.findFirst({
    where: {
      tokenHash: hashToken(token),
      purpose: "PASSWORD_RESET",
      expiresAt: { gt: new Date() },
    },
    select: { userId: true },
  });
  if (!authToken) {
    return NextResponse.json({ error: "This password reset link is invalid or expired." }, { status: 400 });
  }

  const passwordHash = await hash(password, 12);
  try {
    await prisma.$transaction(async (transaction) => {
      const consumedToken = await transaction.authToken.deleteMany({
        where: {
          tokenHash: hashToken(token),
          purpose: "PASSWORD_RESET",
          expiresAt: { gt: new Date() },
        },
      });
      if (consumedToken.count !== 1) throw new ResetTokenAlreadyUsedError();

      await transaction.user.update({ where: { id: authToken.userId }, data: { passwordHash } });
      await transaction.session.deleteMany({ where: { userId: authToken.userId } });
      await transaction.authToken.deleteMany({ where: { userId: authToken.userId } });
    });
  } catch (error) {
    if (error instanceof ResetTokenAlreadyUsedError) {
      return NextResponse.json({ error: "This password reset link is invalid or expired." }, { status: 400 });
    }
    throw error;
  }

  return NextResponse.json({ message: "Password updated. You can now sign in." });
}
