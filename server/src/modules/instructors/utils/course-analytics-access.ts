import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";

import { INSTRUCTOR_MESSAGES } from "../instructor.constants.js";

export async function getOwnedAnalyticsCourse(
  courseId: string,
  auth: AuthenticationContext,
) {
  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden(INSTRUCTOR_MESSAGES.INSTRUCTOR_REQUIRED);
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  return course;
}
