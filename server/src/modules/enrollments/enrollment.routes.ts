import { Router } from "express";

import { requireAuth } from "#app/middlewares/auth.middleware";
import { requireStudent } from "#app/middlewares/role.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { validate } from "#app/middlewares/validate.middleware";

import { enrollmentQuerySchema } from "./validation/index.js";

import { getEnrolledCoursesController } from "./controllers/index.js";

const router = Router();

router.use(noCacheMiddleware);

router.get(
  "/me",
  requireAuth,
  requireStudent,
  validate({ query: enrollmentQuerySchema }),
  getEnrolledCoursesController,
);

export default router;
