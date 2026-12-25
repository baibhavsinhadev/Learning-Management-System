import { z } from "zod";

import { coursePaginationSchema } from "#app/modules/courses/validation/course-pagination.validation";

import { COURSE_STUDENT_FILTERS } from "../instructor.constants.js";

export const courseStudentsQuerySchema = coursePaginationSchema
  .extend({
    status: z.enum(COURSE_STUDENT_FILTERS).default("active"),
  })
  .strict();
