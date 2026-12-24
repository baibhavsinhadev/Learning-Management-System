import { z } from "zod";

import { COURSE_LEVELS } from "../course.constants.js";

import {
  courseTitleSchema,
  courseDescriptionSchema,
  courseCategorySchema,
  courseLevelSchema,
  coursePriceSchema,
} from "./course-fields.validation.js";

export const createCourseSchema = z.strictObject({
  title: courseTitleSchema,
  description: courseDescriptionSchema,
  category: courseCategorySchema,
  level: courseLevelSchema.default(COURSE_LEVELS.BEGINNER),
  price: coursePriceSchema.default(0),
});
