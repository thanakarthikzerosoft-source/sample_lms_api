import { connection, NextResponse } from "next/server";
import { getPublishedCourseBySlug } from "@/server/catalog/courses";

/**
 * Public course detail. Drafts and unknown slugs are indistinguishable (404).
 * GET /api/courses/:slug
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  await connection();

  const { slug } = await params;

  try {
    const course = await getPublishedCourseBySlug(slug);
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    return NextResponse.json({ course });
  } catch (error) {
    console.error("Course detail lookup failed:", error);
    return NextResponse.json({ error: "Could not load this course right now." }, { status: 500 });
  }
}
