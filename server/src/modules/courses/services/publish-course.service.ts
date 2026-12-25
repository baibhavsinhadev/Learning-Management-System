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
  publishOwnedCourse,
} from "#app/modules/courses/course.repository";

import { toCourseSummaryDTO } from "#app/modules/courses/course.mapper";

import type { CourseSummaryDTO } from "#app/modules/courses/course.types";

async function publishInstructorCourse(
  courseId: string,
  auth: AuthenticationContext,
): Promise<CourseSummaryDTO> {
  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can publish courses.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);

  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  // Repeated publication requests are safe.
  if (course.status === COURSE_STATUSES.PUBLISHED) {
    return toCourseSummaryDTO(course);
  }

  if (!course.thumbnail?.publicId || !course.thumbnail?.url) {
    throw AppError.badRequest(COURSE_MESSAGES.PUBLISH_THUMBNAIL_REQUIRED);
  }

  if (course.lectures.length === 0) {
    throw AppError.badRequest(COURSE_MESSAGES.PUBLISH_LECTURES_REQUIRED);
  }

  const hasInvalidLecture = course.lectures.some(
    (lecture) =>
      !lecture.video?.publicId ||
      !lecture.video?.url ||
      !Number.isFinite(lecture.durationSeconds) ||
      lecture.durationSeconds <= 0,
  );

  if (hasInvalidLecture) {
    throw AppError.badRequest(COURSE_MESSAGES.PUBLISH_VIDEO_REQUIRED);
  }

  // Validate the complete document without saving it.
  course.status = COURSE_STATUSES.PUBLISHED;
  course.publishedAt = new Date();

  await course.validate();

  const publishedCourse = await publishOwnedCourse(courseId, auth.userId);

  if (!publishedCourse) {
    const latest = await findOwnedCourse(courseId, auth.userId);

    if (latest?.status === COURSE_STATUSES.PUBLISHED) {
      return toCourseSummaryDTO(latest);
    }

    throw AppError.conflict(COURSE_MESSAGES.PUBLISH_CONFLICT);
  }

  getLogger().info(
    {
      event: "course.publish.completed",
      courseId,
      instructorId: auth.userId,
    },
    COURSE_MESSAGES.PUBLISH_SUCCESS,
  );

  return toCourseSummaryDTO(publishedCourse);
}

export default publishInstructorCourse;
