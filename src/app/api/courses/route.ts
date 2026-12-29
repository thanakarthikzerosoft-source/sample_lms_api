import { connection, NextResponse } from "next/server";
import { courseListQuerySchema } from "@/lib/validations/catalog";
import { listPublishedCourses } from "@/server/catalog/courses";

/**
 * Public course catalog.
 * GET /api/courses?q=&category=&level=&type=&duration=&price=&page=&pageSize=
 */
export async function GET(request: Request) {
  await connection();

  const params = new URL(request.url).searchParams;
  const raw = Object.fromEntries(params.entries());
  const parsed = courseListQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your filters." },
      { status: 400 },
    );
  }

  try {
    const page = await listPublishedCourses(parsed.data);
    return NextResponse.json(page);
  } catch (error) {
    console.error("Course catalog lookup failed:", error);
    return NextResponse.json({ error: "Could not load courses right now." }, { status: 500 });
  }
}
