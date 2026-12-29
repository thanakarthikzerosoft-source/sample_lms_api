import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { createOpaqueToken, hashToken, isValidPasswordLength } from "@/server/auth/session";
import { readJson, registerSchema } from "@/lib/validations/auth";
import { prisma } from "@/server/db";
import { sendVerificationEmail } from "@/server/email";

export async function POST(request: Request) {
  const parsed = registerSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check your details." }, { status: 400 });
  }

  const { name, email, password } = parsed.data;
  if (!isValidPasswordLength(password)) {
    return NextResponse.json({ error: "Password must be 72 bytes or fewer." }, { status: 400 });
  }

  const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existingUser) {
    return NextResponse.json({ error: "An account with this email already exists. Try signing in instead." }, { status: 409 });
  }

  const token = createOpaqueToken();
  const passwordHash = await hash(password, 12);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        authTokens: {
          create: {
            tokenHash: hashToken(token),
            purpose: "EMAIL_VERIFICATION",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        },
      },
    });

    await sendVerificationEmail(user.email, user.name, token);
    return NextResponse.json({ message: "Account created. Check your email to confirm your address." }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists. Try signing in instead." }, { status: 409 });
    }
    console.error("Account registration failed:", error);
    return NextResponse.json({ error: "We could not complete registration. Please try again." }, { status: 500 });
  }
}
