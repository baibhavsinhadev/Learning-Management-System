import { Router } from "express";

import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { requireAuth } from "#app/middlewares/auth.middleware";
import { requireInstructor } from "#app/middlewares/role.middleware";
import { requireJsonContentType } from "#app/middlewares/content-type.middleware";
import { validate } from "#app/middlewares/validate.middleware";

import { updateLectureController } from "#app/modules/lectures/controllers/index";

import {
  lectureParamsSchema,
  updateLectureSchema,
} from "#app/modules/lectures/validation/index";

const router = Router();
router.use(noCacheMiddleware);

router.patch(
  "/:courseId/lectures/:lectureId",
  requireAuth,
  requireInstructor,
  requireJsonContentType,
  validate({ params: lectureParamsSchema, body: updateLectureSchema }),
  updateLectureController,
);

export default router;
