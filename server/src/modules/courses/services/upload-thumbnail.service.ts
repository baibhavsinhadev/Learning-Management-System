import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";
import { runInTransaction } from "#app/lib/transaction";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
  MEDIA_UPLOAD_PURPOSES,
} from "#app/modules/media/media.constants";

import {
  uploadImage,
  reserveMediaUpload,
} from "#app/modules/media/services/index";

import {
  confirmReservedUpload,
  commitReservedUpload,
} from "#app/modules/media/utils/upload-intent";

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

  const reservation = await reserveMediaUpload({
    courseId,
    instructorId: auth.userId,
    purpose: MEDIA_UPLOAD_PURPOSES.COURSE_THUMBNAIL,
  });

  try {
    const uploadedImage = await uploadImage({
      courseId,
      filePath,
      publicId: reservation.publicId,
    });

    await confirmReservedUpload(reservation.intentId);

    const thumbnail: CourseMedia = {
      publicId: uploadedImage.publicId,
      url: uploadedImage.url,
    };

    const updatedCourse = await runInTransaction(async (session) => {
      await commitReservedUpload(reservation.intentId, session, {
        publicId: thumbnail.publicId,
        courseId,
        instructorId: auth.userId,
        purpose: MEDIA_UPLOAD_PURPOSES.COURSE_THUMBNAIL,
      });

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
        throw AppError.conflict(COURSE_MESSAGES.THUMBNAIL_UPDATE_CONFLICT);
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
    });

    logger.info(
      {
        event: "course.thumbnail.upload.completed",
        courseId,
        instructorId: auth.userId,
        intentId: reservation.intentId,
        publicId: thumbnail.publicId,
        replaced: previousPublicId !== null,
      },
      COURSE_MESSAGES.THUMBNAIL_UPLOAD_SUCCESS,
    );

    return toCourseSummaryDTO(updatedCourse);
  } catch (error) {
    logger.error(
      {
        err: error,
        event: "course.thumbnail.upload.incomplete",
        courseId,
        intentId: reservation.intentId,
        publicId: reservation.publicId,
      },
      "Thumbnail upload requires reconciliation.",
    );

    throw error;
  }
}

export default uploadCourseThumbnail;
