import { z } from "zod";

import { courseIdSchema } from "#app/modules/courses/validation/course-fields.validation";

import { lectureIdSchema } from "./lecture-fields.validation.js";

export const lectureParamsSchema = z.strictObject({
  courseId: courseIdSchema,
  lectureId: lectureIdSchema,
});
