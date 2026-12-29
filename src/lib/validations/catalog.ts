import { z } from "zod";

export const courseLevels = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "ALL_LEVELS"] as const;
export const courseTypes = ["SELF_PACED", "INSTRUCTOR_LED", "LIVE"] as const;
export const courseDurationFilters = ["under-2h", "2-4h", "over-4h"] as const;
export const coursePriceFilters = ["free", "under-25", "25-50", "over-50"] as const;

export type CourseDurationFilter = (typeof courseDurationFilters)[number];
export type CoursePriceFilter = (typeof coursePriceFilters)[number];

/** Empty query-string values (`?q=&level=`) mean "no filter", not "invalid". */
function emptyToUndefined(value: unknown) {
  return typeof value === "string" && value.trim() === "" ? undefined : value;
}

export const courseListQuerySchema = z.object({
  q: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(80, "Search must be 80 characters or fewer.").optional(),
  ),
  category: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(80, "Category must be 80 characters or fewer.")
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid category filter.")
      .optional(),
  ),
  level: z.preprocess(emptyToUndefined, z.enum(courseLevels, "Invalid level filter.").optional()),
  type: z.preprocess(emptyToUndefined, z.enum(courseTypes, "Invalid course type filter.").optional()),
  duration: z.preprocess(emptyToUndefined, z.enum(courseDurationFilters, "Invalid duration filter.").optional()),
  price: z.preprocess(emptyToUndefined, z.enum(coursePriceFilters, "Invalid price filter.").optional()),
  page: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number("Page must be a number.")
      .int("Page must be a whole number.")
      .min(1, "Page must be 1 or greater.")
      .max(100000, "Page is too large.")
      .default(1),
  ),
  pageSize: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number("Page size must be a number.")
      .int("Page size must be a whole number.")
      .min(1, "Page size must be at least 1.")
      .max(24, "Page size must be 24 or fewer.")
      .default(9),
  ),
});

export type CourseListQuery = z.infer<typeof courseListQuerySchema>;
