import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";
import { runInTransaction } from "#app/lib/transaction";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
} from "#app/modules/media/media.constants";

import { enqueueMediaCleanup } from "#app/modules/media/media-cleanup.repository";

import { COURSE_MESSAGES, COURSE_STATUSES } from "../course.constants.js";

import {
  findOwnedCourse,
  updateOwnedCourseThumbnail,
} from "../course.repository.js";

import type { CourseSummaryDTO } from "../course.types.js";
import { toCourseSummaryDTO } from "../course.mapper.js";

async function deleteCourseThumbnail(
  courseId: string,
  auth: AuthenticationContext,
): Promise<CourseSummaryDTO> {
  const logger = getLogger();

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can manage course thumbnails.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  if (course.status === COURSE_STATUSES.PUBLISHED) {
    throw AppError.conflict(
      COURSE_MESSAGES.PUBLISHED_THUMBNAIL_DELETE_FORBIDDEN,
    );
  }

  if (!course.thumbnail) {
    throw AppError.notFound(COURSE_MESSAGES.THUMBNAIL_NOT_FOUND);
  }

  const publicId = course.thumbnail.publicId;

  const updatedCourse = await runInTransaction(async (session) => {
    const updated = await updateOwnedCourseThumbnail(
      {
        courseId,
        instructorId: auth.userId,
        expectedPublicId: publicId,
        thumbnail: null,
      },
      session,
    );

    if (!updated) {
      throw AppError.conflict(COURSE_MESSAGES.THUMBNAIL_UPDATE_CONFLICT);
    }

    await enqueueMediaCleanup(
      {
        publicId,
        resourceType: MEDIA_RESOURCE_TYPES.IMAGE,
        deliveryType: MEDIA_DELIVERY_TYPES.PUBLIC,
      },
      session,
    );

    return updated;
  });

  logger.info(
    {
      event: "course.thumbnail.deletion.completed",
      courseId,
      instructorId: auth.userId,
      publicId,
    },
    COURSE_MESSAGES.THUMBNAIL_DELETE_SUCCESS,
  );

  return toCourseSummaryDTO(updatedCourse);
}

export default deleteCourseThumbnail;
