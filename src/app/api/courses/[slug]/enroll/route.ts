import { connection, NextResponse } from "next/server";
import { getCurrentUser } from "@/server/auth/session";
import { enrollInFreeCourse } from "@/server/learning/enrollments";

/**
 * Enroll the signed-in user in a free course. Paid courses are not purchasable yet.
 * POST /api/courses/:slug/enroll
 */
export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  await connection();

  const user = await getCurrentUser();
  if (!user || !user.isActive) {
    return NextResponse.json(
      { error: "Your session has expired. Please sign in again." },
      { status: 401 },
    );
  }

  const { slug } = await params;
  const result = await enrollInFreeCourse(user.id, slug);

  switch (result.kind) {
    case "ok":
      return NextResponse.json(result.data, { status: result.data.alreadyEnrolled ? 200 : 201 });
    case "not-found":
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    case "paid":
      return NextResponse.json(
        { error: "Paid enrollment is not available yet. Free courses can be started right away." },
        { status: 400 },
      );
    default:
      return NextResponse.json(
        { error: "We could not enroll you right now. Please try again." },
        { status: 500 },
      );
  }
}
