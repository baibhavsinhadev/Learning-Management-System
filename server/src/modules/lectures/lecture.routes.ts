import { Router } from "express";

import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { playbackRateLimiter } from "#app/middlewares/rate-limit.middleware";
import { optionalAuth, requireAuth } from "#app/middlewares/auth.middleware";

import {
  requireInstructor,
  requireStudent,
} from "#app/middlewares/role.middleware";

import { requireCourseOwnership } from "#app/middlewares/course-ownership.middleware";

import {
  requireJsonContentType,
  requireMultipartContentType,
} from "#app/middlewares/content-type.middleware";

import { uploadLectureVideo } from "#app/middlewares/upload.middleware";
import { normalizeLectureMultipartBody } from "#app/middlewares/multipart.middleware";
import { validate } from "#app/middlewares/validate.middleware";

import { courseParamsSchema } from "#app/modules/courses/validation/index";

import {
  createLectureController,
  updateLectureController,
  replaceVideoController,
  deleteLectureController,
  reorderLecturesController,
  getPlaybackController,
} from "./controllers/index.js";

import { updateLectureProgressController } from "#app/modules/learning-progress/controllers/index";

import {
  createLectureSchema,
  lectureParamsSchema,
  updateLectureSchema,
  reorderLecturesSchema,
} from "./validation/index.js";

import { updateLectureProgressSchema } from "#app/modules/learning-progress/validation/index";

const router = Router();

router.use(noCacheMiddleware);

// Authorize lecture playback
router.get(
  "/:courseId/lectures/:lectureId/playback",
  playbackRateLimiter,
  optionalAuth,
  validate({ params: lectureParamsSchema }),
  getPlaybackController,
);

// Create lecture
router.post(
  "/:courseId/lectures",
  requireAuth,
  requireInstructor,
  validate({ params: courseParamsSchema }),
  requireCourseOwnership,
  requireMultipartContentType,
  uploadLectureVideo,
  normalizeLectureMultipartBody,
  validate({ body: createLectureSchema }),
  createLectureController,
);

// Reorder lectures
router.patch(
  "/:courseId/lectures/reorder",
  requireAuth,
  requireInstructor,
  requireJsonContentType,
  validate({
    params: courseParamsSchema,
    body: reorderLecturesSchema,
  }),
  reorderLecturesController,
);

// Update student lecture progress
router.patch(
  "/:courseId/lectures/:lectureId/progress",
  requireAuth,
  requireStudent,
  requireJsonContentType,
  validate({ params: lectureParamsSchema, body: updateLectureProgressSchema }),
  updateLectureProgressController,
);

// Update lecture metadata
router.patch(
  "/:courseId/lectures/:lectureId",
  requireAuth,
  requireInstructor,
  requireJsonContentType,
  validate({
    params: lectureParamsSchema,
    body: updateLectureSchema,
  }),
  updateLectureController,
);

// Replace lecture video
router.put(
  "/:courseId/lectures/:lectureId/video",
  requireAuth,
  requireInstructor,
  validate({ params: lectureParamsSchema }),
  requireCourseOwnership,
  requireMultipartContentType,
  uploadLectureVideo,
  replaceVideoController,
);

// Delete lecture
router.delete(
  "/:courseId/lectures/:lectureId",
  requireAuth,
  requireInstructor,
  validate({ params: lectureParamsSchema }),
  requireCourseOwnership,
  deleteLectureController,
);

export default router;
