import { Router } from "express";

import { requireAuth } from "#app/middlewares/auth.middleware";
import { requireInstructor } from "#app/middlewares/role.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { validate } from "#app/middlewares/validate.middleware";

import {
  getCourseStatsController,
  getCourseStudentsController,
  getDashboardStatsController,
} from "./controllers/index.js";

import { courseParamsSchema } from "#app/modules/courses/validation/index";

import { courseStudentsQuerySchema } from "#app/modules/instructors/validation/index";

const router = Router();

router.use(noCacheMiddleware);
router.use(requireAuth, requireInstructor);

// Instructor dashboard statistics
router.get("/dashboard/stats", getDashboardStatsController);

// Individual course enrollment statistics
router.get(
  "/courses/:courseId/stats",
  validate({ params: courseParamsSchema }),
  getCourseStatsController,
);

// Paginated course students
router.get(
  "/courses/:courseId/students",
  validate({ params: courseParamsSchema, query: courseStudentsQuerySchema }),
  getCourseStudentsController,
);

export default router;
