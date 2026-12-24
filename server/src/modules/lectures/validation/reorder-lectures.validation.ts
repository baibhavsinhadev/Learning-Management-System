import { z } from "zod";

import { LECTURE_LIMITS } from "../lecture.constants.js";

import { lectureIdSchema } from "./lecture-fields.validation.js";

export const reorderLecturesSchema = z
  .strictObject({
    lectureIds: z
      .array(lectureIdSchema)
      .min(1)
      .max(LECTURE_LIMITS.MAX_PER_COURSE),
  })
  .refine(({ lectureIds }) => new Set(lectureIds).size === lectureIds.length, {
    message: "Lecture identifiers must not contain duplicates.",
    path: ["lectureIds"],
  });
