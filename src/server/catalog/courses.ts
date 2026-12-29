import type { Prisma } from "@/generated/prisma/client";
import type { CourseListQuery } from "@/lib/validations/catalog";
import { prisma } from "@/server/db";

export const COURSE_STATUS_PUBLISHED = "PUBLISHED" as const;

/** Fields needed to render a course card anywhere in the product. */
export const courseCardSelect = {
  id: true,
  slug: true,
  title: true,
  subtitle: true,
  level: true,
  type: true,
  durationMinutes: true,
  priceCents: true,
  currency: true,
  thumbnailUrl: true,
  publishedAt: true,
  category: { select: { name: true, slug: true } },
  instructor: { select: { name: true } },
  sections: { select: { _count: { select: { lessons: true } } } },
} satisfies Prisma.CourseSelect;

type CourseCardRecord = Prisma.CourseGetPayload<{ select: typeof courseCardSelect }>;

export type CourseCardDTO = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  level: CourseCardRecord["level"];
  type: CourseCardRecord["type"];
  durationMinutes: number;
  priceCents: number;
  currency: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  category: { name: string; slug: string } | null;
  instructor: { name: string } | null;
  sectionCount: number;
  lessonCount: number;
  isFree: boolean;
};

export function toCourseCard(course: CourseCardRecord): CourseCardDTO {
  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    subtitle: course.subtitle,
    level: course.level,
    type: course.type,
    durationMinutes: course.durationMinutes,
    priceCents: course.priceCents,
    currency: course.currency,
    thumbnailUrl: course.thumbnailUrl,
    publishedAt: course.publishedAt?.toISOString() ?? null,
    category: course.category ? { name: course.category.name, slug: course.category.slug } : null,
    instructor: course.instructor ? { name: course.instructor.name } : null,
    sectionCount: course.sections.length,
    lessonCount: course.sections.reduce((total, section) => total + section._count.lessons, 0),
    isFree: course.priceCents === 0,
  };
}

/** Everything needed for the public course detail page (no lesson content URLs). */
export const courseDetailSelect = {
  id: true,
  slug: true,
  title: true,
  subtitle: true,
  description: true,
  level: true,
  type: true,
  durationMinutes: true,
  priceCents: true,
  currency: true,
  thumbnailUrl: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true, description: true } },
  instructor: { select: { id: true, name: true, title: true, bio: true, avatarUrl: true } },
  sections: {
    orderBy: { position: "asc" },
    select: {
      id: true,
      title: true,
      position: true,
      lessons: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          title: true,
          description: true,
          type: true,
          durationSeconds: true,
          position: true,
          isPreview: true,
          materials: {
            orderBy: { createdAt: "asc" },
            select: { id: true, label: true, kind: true, isDownloadable: true },
          },
        },
      },
    },
  },
} satisfies Prisma.CourseSelect;

type CourseDetailRecord = Prisma.CourseGetPayload<{ select: typeof courseDetailSelect }>;

export type CourseLessonDTO = {
  id: string;
  title: string;
  description: string | null;
  type: CourseDetailRecord["sections"][number]["lessons"][number]["type"];
  durationSeconds: number;
  position: number;
  isPreview: boolean;
  materials: Array<{
    id: string;
    label: string;
    kind: CourseDetailRecord["sections"][number]["lessons"][number]["materials"][number]["kind"];
    isDownloadable: boolean;
  }>;
};

export type CourseSectionDTO = {
  id: string;
  title: string;
  position: number;
  lessons: CourseLessonDTO[];
};

export type CourseDetailDTO = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  level: CourseDetailRecord["level"];
  type: CourseDetailRecord["type"];
  durationMinutes: number;
  priceCents: number;
  currency: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isFree: boolean;
  sectionCount: number;
  lessonCount: number;
  totalDurationSeconds: number;
  category: { id: string; name: string; slug: string; description: string | null } | null;
  instructor: { id: string; name: string; title: string | null; bio: string | null; avatarUrl: string | null } | null;
  sections: CourseSectionDTO[];
};

export function toCourseDetail(course: CourseDetailRecord): CourseDetailDTO {
  const sections: CourseSectionDTO[] = course.sections.map((section) => ({
    id: section.id,
    title: section.title,
    position: section.position,
    lessons: section.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      description: lesson.description,
      type: lesson.type,
      durationSeconds: lesson.durationSeconds,
      position: lesson.position,
      isPreview: lesson.isPreview,
      materials: lesson.materials.map((material) => ({
        id: material.id,
        label: material.label,
        kind: material.kind,
        isDownloadable: material.isDownloadable,
      })),
    })),
  }));

  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    level: course.level,
    type: course.type,
    durationMinutes: course.durationMinutes,
    priceCents: course.priceCents,
    currency: course.currency,
    thumbnailUrl: course.thumbnailUrl,
    publishedAt: course.publishedAt?.toISOString() ?? null,
    createdAt: course.createdAt.toISOString(),
    updatedAt: course.updatedAt.toISOString(),
    isFree: course.priceCents === 0,
    sectionCount: sections.length,
    lessonCount: sections.reduce((total, section) => total + section.lessons.length, 0),
    totalDurationSeconds: sections.reduce(
      (total, section) => total + section.lessons.reduce((sum, lesson) => sum + lesson.durationSeconds, 0),
      0,
    ),
    category: course.category,
    instructor: course.instructor,
    sections,
  };
}

export type CatalogCategoryDTO = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  courseCount: number;
};

/** Categories that currently have at least one published course. */
export async function listCatalogCategories(): Promise<CatalogCategoryDTO[]> {
  const categories = await prisma.category.findMany({
    where: { courses: { some: { status: COURSE_STATUS_PUBLISHED } } },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: { select: { courses: { where: { status: COURSE_STATUS_PUBLISHED } } } },
    },
  });

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    courseCount: category._count.courses,
  }));
}

export type CatalogPage = {
  courses: CourseCardDTO[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
  categories: CatalogCategoryDTO[];
};

export async function listPublishedCourses(query: CourseListQuery): Promise<CatalogPage> {
  const filters: Prisma.CourseWhereInput[] = [{ status: COURSE_STATUS_PUBLISHED }];

  if (query.q) {
    const contains = { contains: query.q, mode: "insensitive" as const };
    filters.push({
      OR: [
        { title: contains },
        { subtitle: contains },
        { description: contains },
        { category: { name: contains } },
        { instructor: { name: contains } },
      ],
    });
  }

  if (query.category) filters.push({ category: { slug: query.category } });
  if (query.level) filters.push({ level: query.level });
  if (query.type) filters.push({ type: query.type });

  switch (query.duration) {
    case "under-2h":
      filters.push({ durationMinutes: { lt: 120 } });
      break;
    case "2-4h":
      filters.push({ durationMinutes: { gte: 120, lte: 240 } });
      break;
    case "over-4h":
      filters.push({ durationMinutes: { gt: 240 } });
      break;
  }

  switch (query.price) {
    case "free":
      filters.push({ priceCents: 0 });
      break;
    case "under-25":
      filters.push({ priceCents: { gte: 1, lte: 2499 } });
      break;
    case "25-50":
      filters.push({ priceCents: { gte: 2500, lte: 5000 } });
      break;
    case "over-50":
      filters.push({ priceCents: { gt: 5000 } });
      break;
  }

  const where: Prisma.CourseWhereInput = { AND: filters };
  const skip = (query.page - 1) * query.pageSize;

  const [total, courses, categories] = await Promise.all([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      select: courseCardSelect,
      orderBy: [{ publishedAt: "desc" }, { title: "asc" }],
      skip,
      take: query.pageSize,
    }),
    listCatalogCategories(),
  ]);

  return {
    courses: courses.map(toCourseCard),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    },
    categories,
  };
}

export async function getPublishedCourseBySlug(slug: string): Promise<CourseDetailDTO | null> {
  const course = await prisma.course.findFirst({
    where: { slug, status: COURSE_STATUS_PUBLISHED },
    select: courseDetailSelect,
  });

  return course ? toCourseDetail(course) : null;
}
