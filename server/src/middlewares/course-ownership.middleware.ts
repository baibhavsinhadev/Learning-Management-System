import type { RequestHandler } from "express";

import { AppError } from "#app/lib/app-error";

import { USER_ROLES } from "#app/constants/roles.constants";

import type { CourseParams } from "#app/modules/courses/course.types";
import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";

import { getAuthContext } from "./auth.middleware.js";

export const requireCourseOwnership: RequestHandler = async (
  req,
  res,
  next,
) => {
  const auth = getAuthContext(req);
  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can manage course media.");
  }

  const params = res.locals.validated?.params as CourseParams | undefined;
  if (!params?.courseId) {
    throw AppError.internal(
      new Error("Validated course identifier is missing."),
    );
  }

  const course = await findOwnedCourse(params.courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  next();
};
