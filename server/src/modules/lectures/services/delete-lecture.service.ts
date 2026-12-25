import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";
import { runInTransaction } from "#app/lib/transaction";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import {
  COURSE_MESSAGES,
  COURSE_STATUSES,
} from "#app/modules/courses/course.constants";

import { findOwnedCourse } from "#app/modules/courses/course.repository";

import {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
} from "#app/modules/media/media.constants";

import { enqueueMediaCleanup } from "#app/modules/media/media-cleanup.repository";

import type { InternalDeleteLectureResult } from "../lecture.types.js";

import { LECTURE_MESSAGES } from "../lecture.constants.js";
import { deleteOwnedCourseLecture } from "../lecture.repository.js";
import { toLectureMutationResult } from "../lecture.mapper.js";

async function deleteInstructorLecture(
  courseId: string,
  lectureId: string,
  auth: AuthenticationContext,
): Promise<InternalDeleteLectureResult> {
  const logger = getLogger();

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can delete lectures.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  const lectureExists = course.lectures.some(
    (lecture) => lecture._id.toString() === lectureId,
  );

  if (!lectureExists) {
    throw AppError.notFound(LECTURE_MESSAGES.NOT_FOUND);
  }

  if (course.status !== COURSE_STATUSES.DRAFT) {
    throw AppError.conflict(LECTURE_MESSAGES.PUBLISHED_DELETE_FORBIDDEN);
  }

  const deleted = await runInTransaction(async (session) => {
    const result = await deleteOwnedCourseLecture(
      { courseId, instructorId: auth.userId, lectureId },
      session,
    );

    if (!result) {
      throw AppError.conflict(LECTURE_MESSAGES.DELETION_CONFLICT);
    }

    await enqueueMediaCleanup(
      {
        publicId: result.removedLecture.video.publicId,
        resourceType: MEDIA_RESOURCE_TYPES.VIDEO,
        deliveryType: MEDIA_DELIVERY_TYPES.AUTHENTICATED,
      },
      session,
    );

    return result;
  });

  logger.info(
    {
      event: "lecture.deletion.completed",
      courseId,
      lectureId,
      instructorId: auth.userId,
    },
    LECTURE_MESSAGES.DELETION_SUCCESS,
  );

  return {
    result: {
      ...toLectureMutationResult(deleted.curriculum.lectures),
      deletedLectureId: lectureId,
    },

    removedMedia: deleted.removedLecture.video,
  };
}

export default deleteInstructorLecture;
