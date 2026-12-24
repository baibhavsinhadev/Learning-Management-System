import { z } from "zod";

import { COURSE_STATUS_VALUES } from "../course.constants.js";
import { coursePaginationSchema } from "./course-pagination.validation.js";

export const instructorCourseQuerySchema = coursePaginationSchema.extend({
  status: z.enum(COURSE_STATUS_VALUES).optional(),
});
