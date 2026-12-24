import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { findInstructorCourses } from "#app/modules/courses/course.repository";
import { toInstructorCourseListDTO } from "#app/modules/courses/course.mapper";

import type { InstructorCourseQuery } from "#app/modules/courses/course.types";

async function getInstructorCourses(
  query: InstructorCourseQuery,
  auth: AuthenticationContext,
) {
  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can access instructor courses.");
  }

  const { page, limit, status } = query;

  const result = await findInstructorCourses({
    instructorId: auth.userId,
    skip: (page - 1) * limit,
    limit,
    status,
  });

  return {
    courses: result.courses.map(toInstructorCourseListDTO),
    total: result.total,
  };
}

export default getInstructorCourses;
