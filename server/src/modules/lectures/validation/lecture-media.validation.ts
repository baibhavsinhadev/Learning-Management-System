import { z } from "zod";

import { COURSE_LIMITS } from "#app/modules/courses/course.constants";

import { lectureDurationSchema } from "./lecture-fields.validation.js";

export const verifiedLectureMediaSchema = z.strictObject({
  video: z.strictObject({
    publicId: z
      .string()
      .trim()
      .min(1)
      .max(COURSE_LIMITS.MEDIA_PUBLIC_ID_MAX_LENGTH),

    url: z
      .url({
        protocol: /^https$/,
      })
      .max(COURSE_LIMITS.MEDIA_URL_MAX_LENGTH),
  }),

  durationSeconds: lectureDurationSchema,
});
