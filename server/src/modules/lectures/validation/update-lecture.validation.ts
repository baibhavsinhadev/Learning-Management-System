import { z } from "zod";

import {
  lectureTitleSchema,
  lectureFreePreviewSchema,
} from "./lecture-fields.validation.js";

export const updateLectureSchema = z
  .strictObject({
    title: lectureTitleSchema.optional(),
    freePreview: lectureFreePreviewSchema.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one lecture field must be provided.",
  });
