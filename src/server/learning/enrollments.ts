import type { Prisma } from "@/generated/prisma/client";
import { courseCardSelect, toCourseCard, type CourseCardDTO } from "@/server/catalog/courses";
import { prisma } from "@/server/db";

const enrollmentSelect = {
  id: true,
  status: true,
  source: true,
  enrolledAt: true,
  lastAccessedAt: true,
  completedAt: true,
  course: { select: courseCardSelect },
} satisfies Prisma.EnrollmentSelect;

type EnrollmentRecord = Prisma.EnrollmentGetPayload<{ select: typeof enrollmentSelect }>;

export type EnrollmentSummaryDTO = {
  enrollmentId: string;
  status: EnrollmentRecord["status"];
  source: EnrollmentRecord["source"];
  enrolledAt: string;
  lastAccessedAt: string | null;
  completedAt: string | null;
  course: CourseCardDTO;
  completedLessons: number;
  lessonCount: number;
  progressPercent: number;
};

export type MyLearningDTO = {
  active: EnrollmentSummaryDTO[];
  completed: EnrollmentSummaryDTO[];
};

export type EnrollResponseDTO = {
  alreadyEnrolled: boolean;
  enrollment: {
    id: string;
    status: EnrollmentRecord["status"];
    source: EnrollmentRecord["source"];
    enrolledAt: string;
  };
};

export type EnrollResult =
  | { kind: "ok"; data: EnrollResponseDTO }
  | { kind: "not-found" }
  | { kind: "paid" }
  | { kind: "error" };

/**
 * ACTIVE + COMPLETED enrollments for a student, newest activity first,
 * with completed-lesson counts computed from LessonProgress.
 */
export async function listUserLearning(userId: string): Promise<MyLearningDTO> {
  const enrollments = await prisma.enrollment.findMany({
    where: { userId, status: { in: ["ACTIVE", "COMPLETED"] } },
    select: enrollmentSelect,
  });

  const completedCounts =
    enrollments.length === 0
      ? []
      : await prisma.lessonProgress.groupBy({
          by: ["enrollmentId"],
          where: {
            enrollmentId: { in: enrollments.map((enrollment) => enrollment.id) },
            completedAt: { not: null },
          },
          _count: { _all: true },
        });

  const completedByEnrollment = new Map(
    completedCounts.map((row) => [row.enrollmentId, row._count._all]),
  );

  const summaries: EnrollmentSummaryDTO[] = enrollments.map((enrollment) => {
    const course = toCourseCard(enrollment.course);
    const lessonCount = course.lessonCount;
    const completedLessons = Math.min(completedByEnrollment.get(enrollment.id) ?? 0, lessonCount);
    const progressPercent =
      lessonCount > 0 ? Math.min(100, Math.round((completedLessons / lessonCount) * 100)) : 0;

    return {
      enrollmentId: enrollment.id,
      status: enrollment.status,
      source: enrollment.source,
      enrolledAt: enrollment.enrolledAt.toISOString(),
      lastAccessedAt: enrollment.lastAccessedAt?.toISOString() ?? null,
      completedAt: enrollment.completedAt?.toISOString() ?? null,
      course,
      completedLessons,
      lessonCount,
      progressPercent,
    };
  });

  const activityTime = (summary: EnrollmentSummaryDTO) =>
    new Date(summary.lastAccessedAt ?? summary.enrolledAt).getTime();

  summaries.sort((a, b) => activityTime(b) - activityTime(a));

  return {
    active: summaries.filter((summary) => summary.status === "ACTIVE"),
    completed: summaries.filter((summary) => summary.status === "COMPLETED"),
  };
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

/**
 * Enroll the user in a published free course.
 * Paid courses are rejected until payments are implemented.
 * Re-enrolling is idempotent; a cancelled enrollment is reactivated.
 */
export async function enrollInFreeCourse(userId: string, slug: string): Promise<EnrollResult> {
  try {
    const course = await prisma.course.findFirst({
      where: { slug, status: "PUBLISHED" },
      select: { id: true, priceCents: true },
    });
    if (!course) return { kind: "not-found" };
    if (course.priceCents !== 0) return { kind: "paid" };

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: course.id } },
      select: { id: true, status: true, source: true, enrolledAt: true },
    });

    if (existing && existing.status !== "CANCELLED") {
      return {
        kind: "ok",
        data: {
          alreadyEnrolled: true,
          enrollment: {
            id: existing.id,
            status: existing.status,
            source: existing.source,
            enrolledAt: existing.enrolledAt.toISOString(),
          },
        },
      };
    }

    if (existing) {
      const reactivated = await prisma.enrollment.update({
        where: { id: existing.id },
        data: {
          status: "ACTIVE",
          source: "FREE",
          enrolledAt: new Date(),
          lastAccessedAt: null,
          completedAt: null,
        },
        select: { id: true, status: true, source: true, enrolledAt: true },
      });
      return {
        kind: "ok",
        data: {
          alreadyEnrolled: false,
          enrollment: {
            id: reactivated.id,
            status: reactivated.status,
            source: reactivated.source,
            enrolledAt: reactivated.enrolledAt.toISOString(),
          },
        },
      };
    }

    try {
      const created = await prisma.enrollment.create({
        data: { userId, courseId: course.id, status: "ACTIVE", source: "FREE" },
        select: { id: true, status: true, source: true, enrolledAt: true },
      });
      return {
        kind: "ok",
        data: {
          alreadyEnrolled: false,
          enrollment: {
            id: created.id,
            status: created.status,
            source: created.source,
            enrolledAt: created.enrolledAt.toISOString(),
          },
        },
      };
    } catch (error) {
      // Two concurrent requests from the same user: the loser reports success.
      if (!isUniqueConstraintError(error)) throw error;
      const winner = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId: course.id } },
        select: { id: true, status: true, source: true, enrolledAt: true },
      });
      if (!winner) return { kind: "error" };
      return {
        kind: "ok",
        data: {
          alreadyEnrolled: true,
          enrollment: {
            id: winner.id,
            status: winner.status,
            source: winner.source,
            enrolledAt: winner.enrolledAt.toISOString(),
          },
        },
      };
    }
  } catch (error) {
    console.error("Enrollment failed:", error);
    return { kind: "error" };
  }
}
