import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";

import { uploadVideo } from "#app/modules/media/services/index";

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
  const uploadedVideo = await uploadVideo({
    courseId,
    filePath,
  });

  const media: VerifiedLectureMedia = {
    video: {
      publicId: uploadedVideo.publicId,
      url: uploadedVideo.url,
    },
    durationSeconds: uploadedVideo.durationSeconds,
  };

  try {
    return await createInstructorLecture(
      courseId,
      validatedMetadata,
      media,
      auth,
    );
  } catch (error) {
    logger.error(
      {
        err: error,
        event: "lecture.upload.persistence.failed",
        courseId,
        publicId: media.video.publicId,
      },
      "Uploaded lecture media requires reconciliation.",
    );

    throw error;
  }
}

export default uploadInstructorLecture;
