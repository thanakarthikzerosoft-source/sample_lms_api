import { NextResponse } from "next/server";
import { toAccountUser } from "@/server/auth/account";
import { getCurrentUser } from "@/server/auth/session";

/**
 * Returns the signed-in user for the cookie attached to the request.
 * The UI calls this from its server components (forwarding the cookie)
 * and from the browser (with credentials: "include").
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user || !user.isActive) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({ user: toAccountUser(user) });
}
