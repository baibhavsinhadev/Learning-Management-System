import { Router } from "express";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { isDatabaseConnected } from "#app/config/database";

import { AppError } from "#app/lib/app-error";

import { sendSuccess } from "#app/utils/api-response";

import authRouter from "#app/modules/auth/auth.routes";
import courseRouter from "#app/modules/courses/course.routes";
import lectureRouter from "#app/modules/lectures/lecture.routes";
import enrollmentRouter from "#app/modules/enrollments/enrollment.routes";
import instructorRouter from "#app/modules/instructors/instructor.routes";

const router = Router();

router.get("/", (_req, res) => {
  sendSuccess(res, {
    message: "Welcome to the GreatSkills API.",
    data: {
      name: "GreatSkills API",
      version: "1.0.0",
    },
  });
});

router.get("/health", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");

  sendSuccess(res, {
    message: "GreatSkills API is healthy.",
    data: {
      status: "ok",
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.get("/ready", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");

  if (!isDatabaseConnected()) {
    throw new AppError({
      statusCode: HTTP_STATUS.SERVICE_UNAVAILABLE,
      code: ERROR_CODES.DATABASE_UNAVAILABLE,
      message: "Database temporarily unavailable.",
    });
  }

  sendSuccess(res, {
    message: "GreatSkills API is ready.",
    data: {
      status: "ready",
      database: "connected",
      timestamp: new Date().toISOString(),
    },
  });
});

router.use("/auth", authRouter);
router.use("/courses", lectureRouter);
router.use("/courses", courseRouter);
router.use("/enrollments", enrollmentRouter);
router.use("/instructor", instructorRouter);

export default router;
