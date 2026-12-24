import { z } from "zod";

import { courseQuerySchema } from "./course-query.validation.js";

export const coursePaginationSchema = z.strictObject(
  courseQuerySchema.pick({ page: true, limit: true }).shape,
);
