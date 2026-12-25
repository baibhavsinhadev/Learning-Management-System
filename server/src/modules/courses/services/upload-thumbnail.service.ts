import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";
import { runInTransaction } from "#app/lib/transaction";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
} from "#app/modules/media/media.constants";

import { uploadImage } from "#app/modules/media/services/index";
import { cleanupMedia } from "#app/modules/media/utils/cleanup-media";
import { enqueueMediaCleanup } from "#app/modules/media/media-cleanup.repository";

import { COURSE_MESSAGES } from "../course.constants.js";

import {
  findOwnedCourse,
  updateOwnedCourseThumbnail,
} from "../course.repository.js";

import { toCourseSummaryDTO } from "../course.mapper.js";

import type {
  CourseMedia,
  CourseSummaryDTO,
  UploadCourseThumbnailInput,
} from "../course.types.js";

async function uploadCourseThumbnail(
  input: UploadCourseThumbnailInput,
  auth: AuthenticationContext,
): Promise<CourseSummaryDTO> {
  const logger = getLogger();
  const { courseId, filePath } = input;

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can manage course thumbnails.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);

  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  const previousPublicId = course.thumbnail?.publicId ?? null;

  // External upload must remain outside the transaction.
  const uploadedImage = await uploadImage({
    courseId,
    filePath,
  });

  const thumbnail: CourseMedia = {
    publicId: uploadedImage.publicId,
    url: uploadedImage.url,
  };

  const updatedCourse = await runInTransaction(async (session) => {
    const updated = await updateOwnedCourseThumbnail(
      {
        courseId,
        instructorId: auth.userId,
        expectedPublicId: previousPublicId,
        thumbnail,
      },
      session,
    );

    if (!updated) {
      return null;
    }

    if (previousPublicId) {
      await enqueueMediaCleanup(
        {
          publicId: previousPublicId,
          resourceType: MEDIA_RESOURCE_TYPES.IMAGE,
          deliveryType: MEDIA_DELIVERY_TYPES.PUBLIC,
        },
        session,
      );
    }

    return updated;
  }).catch((error: unknown) => {
    logger.error(
      {
        err: error,
        event: "course.thumbnail.persistence.uncertain",
        courseId,
        publicId: thumbnail.publicId,
        previousPublicId,
      },
      "Thumbnail persistence requires reconciliation.",
    );

    throw error;
  });

  // The transaction completed without updating the course.
  if (!updatedCourse) {
    await cleanupMedia({
      publicId: thumbnail.publicId,
      resourceType: MEDIA_RESOURCE_TYPES.IMAGE,
      deliveryType: MEDIA_DELIVERY_TYPES.PUBLIC,
    });

    throw AppError.conflict(COURSE_MESSAGES.THUMBNAIL_UPDATE_CONFLICT);
  }

  logger.info(
    {
      event: "course.thumbnail.upload.completed",
      courseId,
      instructorId: auth.userId,
      publicId: thumbnail.publicId,
      replaced: previousPublicId !== null,
    },
    COURSE_MESSAGES.THUMBNAIL_UPLOAD_SUCCESS,
  );

  return toCourseSummaryDTO(updatedCourse);
}

export default uploadCourseThumbnail;
