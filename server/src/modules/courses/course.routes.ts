import { Router } from "express";

import { requireAuth } from "#app/middlewares/auth.middleware";
import { requireInstructor } from "#app/middlewares/role.middleware";
import { requireJsonContentType } from "#app/middlewares/content-type.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { validate } from "#app/middlewares/validate.middleware";

import { createCourseController } from "#app/modules/courses/controllers/index";

import { createCourseSchema } from "#app/modules/courses/validation/index";

const router = Router();

router.post(
  "/",
  noCacheMiddleware,
  requireAuth,
  requireInstructor,
  requireJsonContentType,
  validate({ body: createCourseSchema }),
  createCourseController,
);

export default router;
