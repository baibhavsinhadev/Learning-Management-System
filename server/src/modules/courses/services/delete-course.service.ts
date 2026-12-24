import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import {
  COURSE_MESSAGES,
  COURSE_STATUSES,
} from "#app/modules/courses/course.constants";

import {
  findOwnedCourse,
  deleteOwnedDraftCourse,
} from "#app/modules/courses/course.repository";

async function deleteInstructorCourse(
  courseId: string,
  auth: AuthenticationContext,
): Promise<void> {
  const logger = getLogger();

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructor can delete courses");
  }

  const course = await findOwnedCourse(courseId, auth.userId);

  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  if (course.status !== COURSE_STATUSES.DRAFT) {
    throw AppError.conflict(COURSE_MESSAGES.PUBLISHED_DELETE_FORBIDDEN);
  }

  if (course.thumbnail || course.lectures.length > 0) {
    throw AppError.conflict(COURSE_MESSAGES.MEDIA_DELETE_FORBIDDEN);
  }

  const deleted = await deleteOwnedDraftCourse(courseId, auth.userId);
  if (!deleted) {
    throw AppError.conflict(COURSE_MESSAGES.DELETION_CONFLICT);
  }

  logger.info(
    {
      event: "course.deletion.completed",
      courseId,
      instructorId: auth.userId,
    },
    COURSE_MESSAGES.DELETION_SUCCESS,
  );
}

export default deleteInstructorCourse;
