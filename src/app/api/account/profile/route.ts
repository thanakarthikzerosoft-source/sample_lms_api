import { NextResponse } from "next/server";
import { accountUserSelect, toAccountUser } from "@/server/auth/account";
import { getCurrentUser } from "@/server/auth/session";
import { readJson } from "@/lib/validations/auth";
import { profileUpdateSchema } from "@/lib/validations/account";
import { prisma } from "@/server/db";

const unauthorized = () =>
  NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 });

/** Update the signed-in user's own profile. */
export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || !user.isActive) return unauthorized();

  const parsed = profileUpdateSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check your details." }, { status: 400 });
  }

  const { name, headline, bio, avatarUrl } = parsed.data;

  try {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        ...(headline !== undefined ? { headline: headline || null } : {}),
        ...(bio !== undefined ? { bio: bio || null } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl || null } : {}),
      },
      select: accountUserSelect,
    });

    return NextResponse.json({ message: "Profile updated.", user: toAccountUser(updated) });
  } catch (error) {
    console.error("Profile update failed:", error);
    return NextResponse.json({ error: "We could not save your profile. Please try again." }, { status: 500 });
  }
}
