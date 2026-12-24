import { z } from "zod";

import {
  COURSE_QUERY_LIMITS,
  COURSE_SORT_OPTIONS,
  COURSE_SORT_VALUES,
} from "../course.constants.js";

import {
  courseCategorySchema,
  courseLevelSchema,
} from "./course-fields.validation.js";

const pageSchema = z
  .string()
  .regex(/^[1-9]\d*$/, "Invalid page number.")
  .transform(Number)
  .pipe(z.number().int().min(1).max(COURSE_QUERY_LIMITS.MAX_PAGE));

const limitSchema = z
  .string()
  .regex(/^[1-9]\d*$/, "Invalid page limit.")
  .transform(Number)
  .pipe(z.number().int().min(1).max(COURSE_QUERY_LIMITS.MAX_LIMIT));

export const courseQuerySchema = z.strictObject({
  page: pageSchema.default(COURSE_QUERY_LIMITS.DEFAULT_PAGE),
  limit: limitSchema.default(COURSE_QUERY_LIMITS.DEFAULT_LIMIT),

  search: z
    .string()
    .trim()
    .max(COURSE_QUERY_LIMITS.SEARCH_MAX_LENGTH)
    .transform((value) => value || undefined)
    .optional(),

  category: courseCategorySchema.optional(),
  level: courseLevelSchema.optional(),
  sort: z.enum(COURSE_SORT_VALUES).default(COURSE_SORT_OPTIONS.NEWEST),

  free: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});
