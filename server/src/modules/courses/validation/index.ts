import { createCourseSchema } from "./create-course.validation.js";
import { updateCourseSchema } from "./update-course.validation.js";
import { courseParamsSchema } from "./course-params.validation.js";
import { courseQuerySchema } from "./course-query.validation.js";
import { coursePaginationSchema } from "./course-pagination.validation.js";
import { instructorCourseQuerySchema } from "./instructor-course-query.validation.js";

export {
  createCourseSchema,
  updateCourseSchema,
  courseParamsSchema,
  courseQuerySchema,
  coursePaginationSchema,
  instructorCourseQuerySchema,
};
