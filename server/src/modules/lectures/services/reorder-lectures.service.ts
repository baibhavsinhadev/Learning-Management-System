import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";

import { LECTURE_MESSAGES } from "../lecture.constants.js";
import { reorderOwnedCourseLectures } from "../lecture.repository.js";
import { toLectureMutationResult } from "../lecture.mapper.js";

import { reorderLecturesSchema } from "../validation/index.js";

import type {
  ReorderLecturesBody,
  LectureMutationResult,
} from "../lecture.types.js";

async function reorderInstructorLectures(
  courseId: string,
  input: ReorderLecturesBody,
  auth: AuthenticationContext,
): Promise<LectureMutationResult> {
  const logger = getLogger();

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can reorder lectures.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  const validatedOrder = reorderLecturesSchema.safeParse(input);
  if (!validatedOrder.success) {
    throw AppError.badRequest(LECTURE_MESSAGES.INVALID_ORDER);
  }

  const expectedLectureIds = course.lectures.map((lecture) =>
    lecture._id.toString(),
  );

  const orderedLectureIds = validatedOrder.data.lectureIds;
  const existingLectureIds = new Set(expectedLectureIds);

  const validOrder =
    expectedLectureIds.length === orderedLectureIds.length &&
    orderedLectureIds.every((lectureId) => existingLectureIds.has(lectureId));

  if (!validOrder) {
    throw AppError.badRequest(LECTURE_MESSAGES.INVALID_ORDER);
  }

  const updatedCourse = await reorderOwnedCourseLectures({
    courseId,
    instructorId: auth.userId,
    expectedLectureIds,
    orderedLectureIds,
  });

  if (!updatedCourse) {
    throw AppError.conflict(LECTURE_MESSAGES.REORDER_CONFLICT);
  }

  logger.info(
    {
      event: "lecture.reorder.completed",
      courseId,
      instructorId: auth.userId,
      lectureCount: updatedCourse.lectures.length,
    },
    LECTURE_MESSAGES.REORDER_SUCCESS,
  );

  return toLectureMutationResult(updatedCourse.lectures);
}

export default reorderInstructorLectures;
