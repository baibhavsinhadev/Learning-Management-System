import { z } from "zod";

import { courseIdSchema } from "./course-fields.validation.js";

export const courseParamsSchema = z.strictObject({
  courseId: courseIdSchema,
});
