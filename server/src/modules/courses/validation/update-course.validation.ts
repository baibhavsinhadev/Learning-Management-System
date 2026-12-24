import { z } from "zod";

import {
  courseTitleSchema,
  courseDescriptionSchema,
  courseCategorySchema,
  courseLevelSchema,
  coursePriceSchema,
} from "./course-fields.validation.js";

export const updateCourseSchema = z
  .strictObject({
    title: courseTitleSchema.optional(),
    description: courseDescriptionSchema.optional(),
    category: courseCategorySchema.optional(),
    level: courseLevelSchema.optional(),
    price: coursePriceSchema.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one course field must be provided.",
  });
