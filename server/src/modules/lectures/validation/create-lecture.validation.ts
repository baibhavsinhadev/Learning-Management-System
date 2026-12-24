import { z } from "zod";

import {
  lectureTitleSchema,
  lectureFreePreviewSchema,
} from "./lecture-fields.validation.js";

export const createLectureSchema = z.strictObject({
  title: lectureTitleSchema,
  freePreview: lectureFreePreviewSchema.default(false),
});
