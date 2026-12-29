import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { seedCategories, seedCourses, seedInstructors, type SeedMaterial } from "./catalog-data";

/**
 * Demo seed — local development only.
 * Run with: npm run db:seed
 *
 * Safe to re-run: accounts are upserted by email, categories by slug,
 * instructors by id and courses by slug (sections and lessons are rebuilt).
 * Re-seeding resets course content, which also clears lesson progress for
 * those lessons. Change or remove the demo accounts before deploying.
 */
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not configured.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

const demoUsers = [
  {
    name: "Maya Patel",
    email: "student@learnly.test",
    password: "student12345",
    role: "STUDENT",
    headline: "Product designer & lifelong learner",
    bio: "I'm learning design systems and web development so I can build calmer, clearer products.",
  },
  {
    name: "Alex Morgan",
    email: "admin@learnly.test",
    password: "admin12345",
    role: "ADMIN",
    headline: "Learnly administrator",
    bio: null,
  },
] as const;

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function materialFileUrl(courseSlug: string, material: SeedMaterial) {
  const name = slugify(material.label);
  if (material.kind === "LINK") return `https://example.com/learnly/${courseSlug}/${name}`;
  const extension = material.kind === "PDF" ? "pdf" : material.kind === "DOCUMENT" ? "docx" : "txt";
  return `/materials/${courseSlug}/${name}.${extension}`;
}

async function seedCatalog(now: Date) {
  const categoryIds = new Map<string, string>();

  for (const category of seedCategories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description },
      create: { name: category.name, slug: category.slug, description: category.description },
      select: { id: true, slug: true },
    });
    categoryIds.set(saved.slug, saved.id);
  }

  for (const instructor of seedInstructors) {
    await prisma.instructor.upsert({
      where: { id: instructor.id },
      update: { name: instructor.name, title: instructor.title, bio: instructor.bio },
      create: { id: instructor.id, name: instructor.name, title: instructor.title, bio: instructor.bio },
    });
  }

  for (const course of seedCourses) {
    const categoryId = categoryIds.get(course.categorySlug);
    if (!categoryId) throw new Error(`Unknown category "${course.categorySlug}" for ${course.slug}.`);

    const totalSeconds = course.sections.reduce(
      (total, section) => total + section.lessons.reduce((sum, lesson) => sum + lesson.durationSeconds, 0),
      0,
    );
    const publishedAt =
      course.status === "PUBLISHED" && course.publishedDaysAgo !== null
        ? new Date(now.getTime() - course.publishedDaysAgo * 24 * 60 * 60 * 1000)
        : null;

    const fields = {
      title: course.title,
      subtitle: course.subtitle,
      description: course.description,
      level: course.level,
      type: course.type,
      status: course.status,
      durationMinutes: Math.ceil(totalSeconds / 60),
      priceCents: course.priceCents,
      currency: "usd",
      thumbnailUrl: null,
      categoryId,
      instructorId: course.instructorId,
      publishedAt,
    };

    const sections = course.sections.map((section, sectionIndex) => ({
      title: section.title,
      position: sectionIndex,
      lessons: {
        create: section.lessons.map((lesson, lessonIndex) => ({
          title: lesson.title,
          description: lesson.description,
          type: lesson.type ?? "VIDEO",
          durationSeconds: lesson.durationSeconds,
          position: lessonIndex,
          isPreview: lesson.isPreview ?? false,
          isDownloadable: lesson.isDownloadable ?? false,
          materials: {
            create: (lesson.materials ?? []).map((material) => ({
              label: material.label,
              kind: material.kind,
              isDownloadable: material.isDownloadable ?? true,
              fileUrl: materialFileUrl(course.slug, material),
            })),
          },
        })),
      },
    }));

    await prisma.course.upsert({
      where: { slug: course.slug },
      update: { ...fields, sections: { deleteMany: {}, create: sections } },
      create: { slug: course.slug, ...fields, sections: { create: sections } },
    });
  }

  const [categoryCount, instructorCount, publishedCount, draftCount, sectionCount, lessonCount] =
    await Promise.all([
      prisma.category.count(),
      prisma.instructor.count(),
      prisma.course.count({ where: { status: "PUBLISHED" } }),
      prisma.course.count({ where: { status: "DRAFT" } }),
      prisma.section.count(),
      prisma.lesson.count(),
    ]);

  console.log(
    `Seeded catalog: ${categoryCount} categories, ${instructorCount} instructors, ${publishedCount} published + ${draftCount} draft courses, ${sectionCount} sections, ${lessonCount} lessons`,
  );
}

async function main() {
  const now = new Date();

  for (const demo of demoUsers) {
    const passwordHash = await hash(demo.password, 12);
    const profile = {
      name: demo.name,
      role: demo.role,
      passwordHash,
      isActive: true,
      emailVerifiedAt: now,
      headline: demo.headline,
      bio: demo.bio,
    };

    await prisma.user.upsert({
      where: { email: demo.email },
      update: profile,
      create: { email: demo.email, ...profile },
    });

    console.log(`Seeded ${demo.role.toLowerCase()}: ${demo.email} / ${demo.password}`);
  }

  await seedCatalog(now);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
