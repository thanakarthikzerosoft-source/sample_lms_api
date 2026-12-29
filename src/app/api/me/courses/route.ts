import { connection, NextResponse } from "next/server";
import { getCurrentUser } from "@/server/auth/session";
import { listUserLearning } from "@/server/learning/enrollments";

/**
 * The signed-in student's learning: in-progress and completed enrollments.
 * GET /api/me/courses
 */
export async function GET() {
  await connection();

  const user = await getCurrentUser();
  if (!user || !user.isActive) {
    return NextResponse.json(
      { error: "Your session has expired. Please sign in again." },
      { status: 401 },
    );
  }

  try {
    const learning = await listUserLearning(user.id);
    return NextResponse.json(learning);
  } catch (error) {
    console.error("Learning lookup failed:", error);
    return NextResponse.json({ error: "Could not load your courses right now." }, { status: 500 });
  }
}
