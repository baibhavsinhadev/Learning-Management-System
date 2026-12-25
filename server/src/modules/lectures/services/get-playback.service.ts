import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";

import { findPublicInstructorById } from "#app/modules/courses/course.repository";

import { hasActiveEnrollment } from "#app/modules/enrollments/enrollment.repository";

import { createPlaybackUrl } from "#app/modules/media/services/index";

import type { LecturePlaybackDTO } from "../lecture.types.js";
import { LECTURE_MESSAGES } from "../lecture.constants.js";
import { findLecturePlaybackSource } from "../lecture.repository.js";

import { resolveLecturePlaybackAccess } from "../utils/playback-access.js";

async function getLecturePlayback(
  courseId: string,
  lectureId: string,
  auth?: AuthenticationContext,
): Promise<LecturePlaybackDTO> {
  const logger = getLogger();

  const course = await findLecturePlaybackSource(courseId, lectureId);
  if (!course) {
    throw AppError.notFound(LECTURE_MESSAGES.NOT_FOUND);
  }

  const lecture = course.lectures[0];
  if (!lecture) {
    throw AppError.notFound(LECTURE_MESSAGES.NOT_FOUND);
  }

  let access = resolveLecturePlaybackAccess(course, lecture, auth);
  if (access === "hidden") {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  if (access !== "owner") {
    const instructor = await findPublicInstructorById(
      course.instructor.toString(),
    );

    if (!instructor) {
      throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
    }
  }

  if (access === "forbidden" && auth?.user.role === USER_ROLES.STUDENT) {
    const isEnrolled = await hasActiveEnrollment(
      auth.userId,
      course._id.toString(),
    );

    access = resolveLecturePlaybackAccess(course, lecture, auth, isEnrolled);
  }

  if (access === "forbidden") {
    throw AppError.forbidden(LECTURE_MESSAGES.PLAYBACK_FORBIDDEN);
  }

  if (!lecture.video?.publicId || !lecture.video.url) {
    throw AppError.serviceUnavailable(LECTURE_MESSAGES.MEDIA_NOT_AVAILABLE);
  }

  const playback = createPlaybackUrl({
    courseId: course._id.toString(),
    publicId: lecture.video.publicId,
    originalUrl: lecture.video.url,
  });

  logger.info(
    {
      event: "lecture.playback.authorized",
      courseId,
      lectureId,
      userId: auth?.userId,
      access,
    },
    LECTURE_MESSAGES.PLAYBACK_SUCCESS,
  );

  return {
    lectureId: lecture._id.toString(),
    durationSeconds: lecture.durationSeconds,
    ...playback,
  };
}

export default getLecturePlayback;
