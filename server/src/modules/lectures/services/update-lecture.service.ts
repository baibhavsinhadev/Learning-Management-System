import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findOwnedCourse } from "#app/modules/courses/course.repository";

import { LECTURE_MESSAGES } from "../lecture.constants.js";
import { updateOwnedCourseLecture } from "../lecture.repository.js";
import { toLectureMutationResult } from "../lecture.mapper.js";

import { updateLectureSchema } from "../validation/index.js";

import type {
  UpdateLectureBody,
  LectureMutationResult,
} from "../lecture.types.js";

async function updateInstructorLecture(
  courseId: string,
  lectureId: string,
  input: UpdateLectureBody,
  auth: AuthenticationContext,
): Promise<LectureMutationResult> {
  const logger = getLogger();

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can update lectures.");
  }

  const course = await findOwnedCourse(courseId, auth.userId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  const lectureExists = course.lectures.some(
    (lecture) => lecture._id.toString() === lectureId,
  );

  if (!lectureExists) {
    throw AppError.notFound(LECTURE_MESSAGES.NOT_FOUND);
  }

  const metadata = updateLectureSchema.safeParse(input);
  if (!metadata.success) {
    throw AppError.badRequest(LECTURE_MESSAGES.INVALID_UPDATE);
  }

  const updatedCourse = await updateOwnedCourseLecture({
    courseId,
    instructorId: auth.userId,
    lectureId,
    input: metadata.data,
  });

  if (!updatedCourse) {
    throw AppError.conflict(LECTURE_MESSAGES.UPDATE_CONFLICT);
  }

  logger.info(
    {
      event: "lecture.update.completed",
      courseId,
      lectureId,
      instructorId: auth.userId,
      updatedFields: Object.keys(metadata.data),
    },
    LECTURE_MESSAGES.UPDATE_SUCCESS,
  );

  return toLectureMutationResult(updatedCourse.lectures);
}

export default updateInstructorLecture;
