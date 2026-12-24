import { Router } from "express";

import { AppError } from "#app/lib/app-error";

import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { requireAuth } from "#app/middlewares/auth.middleware";
import { requireInstructor } from "#app/middlewares/role.middleware";
import { requireCourseOwnership } from "#app/middlewares/course-ownership.middleware";
import { requireJsonContentType } from "#app/middlewares/content-type.middleware";
import { validate } from "#app/middlewares/validate.middleware";

import { courseParamsSchema } from "#app/modules/courses/validation/index";

import { updateLectureController } from "#app/modules/lectures/controllers/index";

import {
  lectureParamsSchema,
  updateLectureSchema,
} from "#app/modules/lectures/validation/index";

const router = Router();

router.use(noCacheMiddleware);

// Create lecture
router.post(
  "/:courseId/lectures",
  requireAuth,
  requireInstructor,
  validate({ params: courseParamsSchema }),
  requireCourseOwnership,
  () => {
    throw AppError.serviceUnavailable(
      "Lecture video upload is not available yet.",
    );
  },
);

// Update lecture
router.patch(
  "/:courseId/lectures/:lectureId",
  requireAuth,
  requireInstructor,
  requireJsonContentType,
  validate({ params: lectureParamsSchema, body: updateLectureSchema }),
  updateLectureController,
);

// Delete lecture
router.delete(
  "/:courseId/lectures/:lectureId",
  requireAuth,
  requireInstructor,
  validate({ params: lectureParamsSchema }),
  requireCourseOwnership,
  () => {
    throw AppError.serviceUnavailable(
      "Lecture media deletion is not available yet.",
    );
  },
);

export default router;
