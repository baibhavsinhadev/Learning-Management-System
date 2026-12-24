import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import type { InstructorCourseDetailDTO } from "#app/modules/courses/course.types";
import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";
import { toInstructorCourseDetailDTO } from "#app/modules/courses/course.mapper";

async function getInstructorCourse(
  courseId: string,
  auth: AuthenticationContext,
): Promise<InstructorCourseDetailDTO> {
  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can access instructor courses.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  return toInstructorCourseDetailDTO(course);
}

export default getInstructorCourse;
