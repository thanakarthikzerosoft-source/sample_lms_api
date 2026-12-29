import { NextResponse } from "next/server";
import { z } from "zod";
import { hashToken } from "@/server/auth/session";
import { readJson } from "@/lib/validations/auth";
import { prisma } from "@/server/db";

const schema = z.object({ token: z.string().min(1) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json({ error: "This confirmation link is invalid or expired." }, { status: 400 });
  }

  const authToken = await prisma.authToken.findFirst({
    where: {
      tokenHash: hashToken(parsed.data.token),
      purpose: "EMAIL_VERIFICATION",
      expiresAt: { gt: new Date() },
    },
    select: { userId: true },
  });
  if (!authToken) {
    return NextResponse.json({ error: "This confirmation link is invalid or expired." }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: authToken.userId },
      data: { emailVerifiedAt: new Date() },
    }),
    prisma.authToken.deleteMany({
      where: { userId: authToken.userId, purpose: "EMAIL_VERIFICATION" },
    }),
  ]);
  return NextResponse.json({ message: "Your email is confirmed. You can now sign in." });
}
