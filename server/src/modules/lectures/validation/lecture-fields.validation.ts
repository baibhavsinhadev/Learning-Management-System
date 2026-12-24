import { z } from "zod";

import { LECTURE_LIMITS } from "../lecture.constants.js";

export const lectureIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid lecture identifier.")
  .transform((value) => value.toLowerCase());

export const lectureTitleSchema = z
  .string()
  .trim()
  .min(
    LECTURE_LIMITS.TITLE_MIN_LENGTH,
    `Lecture title must contain at least ${LECTURE_LIMITS.TITLE_MIN_LENGTH} characters.`,
  )
  .max(
    LECTURE_LIMITS.TITLE_MAX_LENGTH,
    `Lecture title cannot exceed ${LECTURE_LIMITS.TITLE_MAX_LENGTH} characters.`,
  );

export const lectureDurationSchema = z
  .number()
  .int()
  .min(LECTURE_LIMITS.DURATION_MIN_SECONDS)
  .max(LECTURE_LIMITS.DURATION_MAX_SECONDS);

export const lectureFreePreviewSchema = z.boolean();
