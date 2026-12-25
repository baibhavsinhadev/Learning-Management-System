import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";

import { MEDIA_UPLOAD_PURPOSES } from "#app/modules/media/media.constants";

import {
  uploadVideo,
  reserveMediaUpload,
} from "#app/modules/media/services/index";

import { confirmReservedUpload } from "#app/modules/media/utils/upload-intent";

import { LECTURE_LIMITS, LECTURE_MESSAGES } from "../lecture.constants.js";

import { createLectureSchema } from "../validation/index.js";

import type {
  LectureMutationResult,
  UploadLectureInput,
  VerifiedLectureMedia,
} from "../lecture.types.js";

import createInstructorLecture from "./create-lecture.service.js";

async function uploadInstructorLecture(
  input: UploadLectureInput,
  auth: AuthenticationContext,
): Promise<LectureMutationResult> {
  const logger = getLogger();

  const { courseId, filePath, metadata } = input;

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can create lectures.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  if (course.lectures.length >= LECTURE_LIMITS.MAX_PER_COURSE) {
    throw AppError.conflict(LECTURE_MESSAGES.LIMIT_REACHED);
  }

  const validatedMetadata = createLectureSchema.parse(metadata);

  const reservation = await reserveMediaUpload({
    courseId,
    instructorId: auth.userId,
    purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_CREATION,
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

    return await createInstructorLecture(
      courseId,
      validatedMetadata,
      media,
      auth,
      reservation.intentId,
    );
  } catch (error) {
    logger.error(
      {
        err: error,
        event: "lecture.upload.incomplete",
        courseId,
        intentId: reservation.intentId,
        publicId: reservation.publicId,
      },
      "Lecture upload requires reconciliation.",
    );

    throw error;
  }
}

export default uploadInstructorLecture;
