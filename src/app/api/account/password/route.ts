import { compare, hash } from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hashToken, isValidPasswordLength, SESSION_COOKIE } from "@/server/auth/session";
import { readJson } from "@/lib/validations/auth";
import { passwordChangeSchema } from "@/lib/validations/account";
import { prisma } from "@/server/db";

const unauthorized = () =>
  NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });

/**
 * Change the signed-in user's password.
 * Keeps the current session active and revokes every other session and any
 * pending password-reset tokens.
 */
export async function POST(request: Request) {
  const sessionToken = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!sessionToken) return unauthorized();

  const currentTokenHash = hashToken(sessionToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash: currentTokenHash, expiresAt: { gt: new Date() } },
    select: {
      user: { select: { id: true, isActive: true, passwordHash: true } },
    },
  });
  if (!session || !session.user.isActive) return unauthorized();

  const parsed = passwordChangeSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check your details." }, { status: 400 });
  }

  const { currentPassword, newPassword } = parsed.data;
  if (!isValidPasswordLength(newPassword)) {
    return NextResponse.json({ error: "Password must be 72 bytes or fewer." }, { status: 400 });
  }

  const matches = await compare(currentPassword, session.user.passwordHash);
  if (!matches) {
    return NextResponse.json({ error: "Your current password is incorrect." }, { status: 400 });
  }
  if (currentPassword === newPassword) {
    return NextResponse.json(
      { error: "Choose a new password that is different from your current one." },
      { status: 400 },
    );
  }

  const passwordHash = await hash(newPassword, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: session.user.id }, data: { passwordHash } }),
    prisma.session.deleteMany({
      where: { userId: session.user.id, tokenHash: { not: currentTokenHash } },
    }),
    prisma.authToken.deleteMany({
      where: { userId: session.user.id, purpose: "PASSWORD_RESET" },
    }),
  ]);

  return NextResponse.json({ message: "Password updated. Any other devices have been signed out." });
}
