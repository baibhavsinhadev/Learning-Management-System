import { Router } from "express";

import { requireAuth } from "#app/middlewares/auth.middleware";

import {
  requireInstructor,
  requireStudent,
} from "#app/middlewares/role.middleware";

import {
  requireJsonContentType,
  requireMultipartContentType,
} from "#app/middlewares/content-type.middleware";

import { requireCourseOwnership } from "#app/middlewares/course-ownership.middleware";
import { uploadThumbnail } from "#app/middlewares/upload.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { validate } from "#app/middlewares/validate.middleware";

import {
  createCourseController,
  updateCourseController,
  deleteCourseController,
  getCourseController,
  getCoursesController,
  getCategoriesController,
  getInstructorCoursesController,
  getInstructorCourseController,
  uploadThumbnailController,
  deleteThumbnailController,
  publishInstructorCourseController,
} from "#app/modules/courses/controllers/index";

import {
  enrollCourseController,
  getEnrollmentStatusController,
} from "#app/modules/enrollments/controllers/index";

import {
  createCourseSchema,
  updateCourseSchema,
  courseParamsSchema,
  courseQuerySchema,
  instructorCourseQuerySchema,
} from "#app/modules/courses/validation/index";

import { getCourseProgressController } from "#app/modules/learning-progress/controllers/index";

const router = Router();
router.use(noCacheMiddleware);

router.get("/", validate({ query: courseQuerySchema }), getCoursesController);
router.get("/categories", getCategoriesController);

router.get(
  "/instructor",
  requireAuth,
  requireInstructor,
  validate({ query: instructorCourseQuerySchema }),
  getInstructorCoursesController,
);

router.get(
  "/instructor/:courseId",
  requireAuth,
  requireInstructor,
  validate({ params: courseParamsSchema }),
  getInstructorCourseController,
);

router.get(
  "/:courseId",
  validate({ params: courseParamsSchema }),
  getCourseController,
);

router.post(
  "/",
  requireAuth,
  requireInstructor,
  requireJsonContentType,
  validate({ body: createCourseSchema }),
  createCourseController,
);

router.patch(
  "/:courseId",
  requireAuth,
  requireInstructor,
  requireJsonContentType,
  validate({ params: courseParamsSchema, body: updateCourseSchema }),
  updateCourseController,
);

router.delete(
  "/:courseId",
  requireAuth,
  requireInstructor,
  validate({ params: courseParamsSchema }),
  deleteCourseController,
);

router.put(
  "/:courseId/thumbnail",
  requireAuth,
  requireInstructor,
  validate({ params: courseParamsSchema }),
  requireCourseOwnership,
  requireMultipartContentType,
  uploadThumbnail,
  uploadThumbnailController,
);

router.delete(
  "/:courseId/thumbnail",
  requireAuth,
  requireInstructor,
  validate({ params: courseParamsSchema }),
  deleteThumbnailController,
);

router.patch(
  "/:courseId/publish",
  requireAuth,
  requireInstructor,
  validate({ params: courseParamsSchema }),
  publishInstructorCourseController,
);

router.post(
  "/:courseId/enroll",
  requireAuth,
  requireStudent,
  validate({ params: courseParamsSchema }),
  enrollCourseController,
);

router.get(
  "/:courseId/enrollment",
  requireAuth,
  requireStudent,
  validate({ params: courseParamsSchema }),
  getEnrollmentStatusController,
);

// Get authenticated student's course progress
router.get(
  "/:courseId/progress",
  requireAuth,
  requireStudent,
  validate({ params: courseParamsSchema }),
  getCourseProgressController,
);

export default router;
