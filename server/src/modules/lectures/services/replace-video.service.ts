import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";
import { runInTransaction } from "#app/lib/transaction";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";

import {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
  MEDIA_UPLOAD_PURPOSES,
} from "#app/modules/media/media.constants";

import {
  uploadVideo,
  reserveMediaUpload,
} from "#app/modules/media/services/index";

import {
  confirmReservedUpload,
  commitReservedUpload,
} from "#app/modules/media/utils/upload-intent";

import { enqueueMediaCleanup } from "#app/modules/media/media-cleanup.repository";

import { LECTURE_MESSAGES } from "../lecture.constants.js";
import { replaceOwnedLectureVideo } from "../lecture.repository.js";
import { toLectureMutationResult } from "../lecture.mapper.js";

import { verifiedLectureMediaSchema } from "../validation/index.js";

import type {
  LectureMutationResult,
  ReplaceLectureVideoInput,
  VerifiedLectureMedia,
} from "../lecture.types.js";

async function replaceInstructorLectureVideo(
  input: ReplaceLectureVideoInput,
  auth: AuthenticationContext,
): Promise<LectureMutationResult> {
  const logger = getLogger();

  const { courseId, lectureId, filePath } = input;

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can replace lecture videos.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  const lecture = course.lectures.find(
    (item) => item._id.toString() === lectureId,
  );

  if (!lecture) {
    throw AppError.notFound(LECTURE_MESSAGES.NOT_FOUND);
  }

  const previousPublicId = lecture.video.publicId;

  const reservation = await reserveMediaUpload({
    courseId,
    instructorId: auth.userId,
    lectureId,
    purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_REPLACEMENT,
  });

  try {
    const uploadedVideo = await uploadVideo({
      courseId,
      filePath,
      publicId: reservation.publicId,
    });

    await confirmReservedUpload(reservation.intentId);

    const media: VerifiedLectureMedia = {
      video: { publicId: uploadedVideo.publicId, url: uploadedVideo.url },
      durationSeconds: uploadedVideo.durationSeconds,
    };

    const verifiedMedia = verifiedLectureMediaSchema.safeParse(media);
    if (!verifiedMedia.success) {
      throw AppError.badRequest(LECTURE_MESSAGES.INVALID_MEDIA);
    }

    const updatedCourse = await runInTransaction(async (session) => {
      await commitReservedUpload(reservation.intentId, session, {
        publicId: verifiedMedia.data.video.publicId,
        courseId,
        instructorId: auth.userId,
        lectureId,
        purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_REPLACEMENT,
      });

      const updated = await replaceOwnedLectureVideo(
        {
          courseId,
          instructorId: auth.userId,
          lectureId,
          expectedPublicId: previousPublicId,
          media: verifiedMedia.data,
        },
        session,
      );

      if (!updated) {
        throw AppError.conflict(LECTURE_MESSAGES.VIDEO_REPLACEMENT_CONFLICT);
      }

      await enqueueMediaCleanup(
        {
          publicId: previousPublicId,
          resourceType: MEDIA_RESOURCE_TYPES.VIDEO,
          deliveryType: MEDIA_DELIVERY_TYPES.AUTHENTICATED,
        },
        session,
      );

      return updated;
    });

    logger.info(
      {
        event: "lecture.video.replacement.completed",
        courseId,
        lectureId,
        instructorId: auth.userId,
        intentId: reservation.intentId,
        publicId: media.video.publicId,
        durationSeconds: media.durationSeconds,
      },
      LECTURE_MESSAGES.VIDEO_REPLACEMENT_SUCCESS,
    );

    return toLectureMutationResult(updatedCourse.lectures);
  } catch (error) {
    logger.error(
      {
        err: error,
        event: "lecture.video.replacement.incomplete",
        courseId,
        lectureId,
        intentId: reservation.intentId,
        publicId: reservation.publicId,
        previousPublicId,
      },
      "Lecture video replacement requires reconciliation.",
    );

    throw error;
  }
}

export default replaceInstructorLectureVideo;
