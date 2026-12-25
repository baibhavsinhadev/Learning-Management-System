import { Types } from "mongoose";

import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";
import { runInTransaction } from "#app/lib/transaction";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";

import { commitReservedUpload } from "#app/modules/media/utils/upload-intent";

import { LECTURE_LIMITS, LECTURE_MESSAGES } from "../lecture.constants.js";

import { appendOwnedCourseLecture } from "../lecture.repository.js";
import { toLectureMutationResult } from "../lecture.mapper.js";

import { MEDIA_UPLOAD_PURPOSES } from "#app/modules/media/media.constants";

import {
  createLectureSchema,
  verifiedLectureMediaSchema,
} from "../validation/index.js";

import type {
  CreateLectureBody,
  VerifiedLectureMedia,
  ICourseLecture,
  LectureMutationResult,
} from "../lecture.types.js";

async function createInstructorLecture(
  courseId: string,
  input: CreateLectureBody,
  media: VerifiedLectureMedia,
  auth: AuthenticationContext,
  intentId: string,
): Promise<LectureMutationResult> {
  const logger = getLogger();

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

  const metadata = createLectureSchema.safeParse(input);
  if (!metadata.success) {
    throw AppError.badRequest("Invalid lecture metadata.");
  }

  const verifiedMedia = verifiedLectureMediaSchema.safeParse(media);
  if (!verifiedMedia.success) {
    throw AppError.badRequest(LECTURE_MESSAGES.INVALID_MEDIA);
  }

  const lecture: ICourseLecture = {
    _id: new Types.ObjectId(),
    title: metadata.data.title,
    freePreview: metadata.data.freePreview,
    video: verifiedMedia.data.video,
    durationSeconds: verifiedMedia.data.durationSeconds,
  };

  const updatedCourse = await runInTransaction(async (session) => {
    await commitReservedUpload(intentId, session, {
      publicId: lecture.video.publicId,
      courseId,
      instructorId: auth.userId,
      purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_CREATION,
    });

    const updated = await appendOwnedCourseLecture(
      { courseId, instructorId: auth.userId, lecture },
      session,
    );

    if (!updated) {
      throw AppError.conflict(LECTURE_MESSAGES.CREATION_CONFLICT);
    }

    return updated;
  });

  logger.info(
    {
      event: "lecture.creation.completed",
      courseId,
      lectureId: lecture._id.toString(),
      instructorId: auth.userId,
      intentId,
    },
    LECTURE_MESSAGES.CREATION_SUCCESS,
  );

  return toLectureMutationResult(updatedCourse.lectures);
}

export default createInstructorLecture;
