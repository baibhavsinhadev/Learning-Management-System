import { z } from "zod";

import { COURSE_LEVEL_VALUES, COURSE_LIMITS } from "../course.constants.js";

export const courseTitleSchema = z
  .string()
  .trim()
  .min(
    COURSE_LIMITS.TITLE_MIN_LENGTH,
    `Course title must contain at least ${COURSE_LIMITS.TITLE_MIN_LENGTH} characters.`,
  )
  .max(
    COURSE_LIMITS.TITLE_MAX_LENGTH,
    `Course title cannot exceed ${COURSE_LIMITS.TITLE_MAX_LENGTH} characters.`,
  );

export const courseDescriptionSchema = z
  .string()
  .trim()
  .min(
    COURSE_LIMITS.DESCRIPTION_MIN_LENGTH,
    `Course description must contain at least ${COURSE_LIMITS.DESCRIPTION_MIN_LENGTH} characters.`,
  )
  .max(
    COURSE_LIMITS.DESCRIPTION_MAX_LENGTH,
    `Course description cannot exceed ${COURSE_LIMITS.DESCRIPTION_MAX_LENGTH} characters.`,
  );

export const courseCategorySchema = z
  .string()
  .trim()
  .min(
    COURSE_LIMITS.CATEGORY_MIN_LENGTH,
    "Please provide a valid course category.",
  )
  .max(
    COURSE_LIMITS.CATEGORY_MAX_LENGTH,
    `Course category cannot exceed ${COURSE_LIMITS.CATEGORY_MAX_LENGTH} characters.`,
  );

export const courseLevelSchema = z.enum(COURSE_LEVEL_VALUES, {
  error: "Please select a valid course level.",
});

export const coursePriceSchema = z
  .number()
  .int("Course price must be an integer.")
  .min(COURSE_LIMITS.PRICE_MIN, "Course price cannot be negative.")
  .max(
    COURSE_LIMITS.PRICE_MAX,
    "Course price exceeds the maximum allowed amount.",
  );

export const courseIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid course identifier.")
  .transform((value) => value.toLowerCase());
