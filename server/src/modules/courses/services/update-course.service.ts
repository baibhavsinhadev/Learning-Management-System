import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";

import {
  findOwnedCourse,
  updateCourse,
} from "#app/modules/courses/course.repository";

import { toCourseSummaryDTO } from "#app/modules/courses/course.mapper";

import type {
  CourseSummaryDTO,
  UpdateCourseBody,
} from "#app/modules/courses/course.types";

async function updateInstructorCourse(
  courseId: string,
  input: UpdateCourseBody,
  auth: AuthenticationContext,
): Promise<CourseSummaryDTO> {
  const logger = getLogger();

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can update courses.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  const updatedCourse = await updateCourse(course, input);

  logger.info(
    {
      event: "course.update.completed",
      courseId: updatedCourse._id.toString(),
      instructorId: auth.userId,
      updatedFields: Object.keys(input).filter(
        (key) => input[key as keyof UpdateCourseBody] !== undefined,
      ),
    },
    COURSE_MESSAGES.UPDATE_SUCCESS,
  );

  return toCourseSummaryDTO(updatedCourse);
}

export default updateInstructorCourse;
