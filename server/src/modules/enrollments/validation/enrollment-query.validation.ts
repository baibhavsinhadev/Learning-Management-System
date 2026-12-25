import { coursePaginationSchema } from "#app/modules/courses/validation/course-pagination.validation";

export const enrollmentQuerySchema = coursePaginationSchema.strict();
