import { Router } from "express";

import { requireAuth } from "#app/middlewares/auth.middleware";
import { requireInstructor } from "#app/middlewares/role.middleware";
import { requireJsonContentType } from "#app/middlewares/content-type.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { validate } from "#app/middlewares/validate.middleware";

import {
  createCourseController,
  deleteCourseController,
  getCategoriesController,
  getCourseController,
  getCoursesController,
  updateCourseController,
} from "#app/modules/courses/controllers/index";

import {
  courseParamsSchema,
  courseQuerySchema,
  createCourseSchema,
  updateCourseSchema,
} from "#app/modules/courses/validation/index";

const router = Router();
router.use(noCacheMiddleware);

router.get(
  "/",
  validate({ query: courseQuerySchema }),
  getCoursesController,
);

router.get("/categories", getCategoriesController);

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

router.get(
  "/:courseId",
  validate({ params: courseParamsSchema }),
  getCourseController,
);

export default router;
