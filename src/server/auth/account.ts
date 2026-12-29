import type { Prisma } from "@/generated/prisma/client";

/** Safe user fields returned to the UI. Never includes passwordHash. */
export const accountUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  avatarUrl: true,
  headline: true,
  bio: true,
  emailVerifiedAt: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

type AccountUserRecord = Prisma.UserGetPayload<{ select: typeof accountUserSelect }>;

export type AccountUser = {
  id: string;
  name: string;
  email: string;
  role: AccountUserRecord["role"];
  avatarUrl: string | null;
  headline: string | null;
  bio: string | null;
  emailVerified: boolean;
  createdAt: string;
};

export function toAccountUser(user: AccountUserRecord): AccountUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    headline: user.headline,
    bio: user.bio,
    emailVerified: Boolean(user.emailVerifiedAt),
    createdAt: user.createdAt.toISOString(),
  };
}
