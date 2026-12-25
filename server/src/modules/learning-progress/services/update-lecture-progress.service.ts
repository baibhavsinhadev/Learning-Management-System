import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { LECTURE_MESSAGES } from "#app/modules/lectures/lecture.constants";

import { findActiveEnrollment } from "#app/modules/enrollments/enrollment.repository";

import {
  assertStudent,
  getEnrollmentEligibleCourse,
} from "#app/modules/enrollments/utils/enrollment-eligibility";

import { LEARNING_PROGRESS_MESSAGES } from "../learning-progress.constants.js";

import {
  markLectureCompleted,
  markLectureIncomplete,
} from "../learning-progress.repository.js";

import type {
  LectureProgressDTO,
  UpdateLectureProgressInput,
} from "../learning-progress.types.js";

async function updateLectureProgress(
  input: UpdateLectureProgressInput,
  auth: AuthenticationContext,
): Promise<LectureProgressDTO> {
  assertStudent(auth);

  const logger = getLogger();

  const { courseId, lectureId, completed } = input;

  // Verify that the course is published and
  // belongs to an active instructor.
  const course = await getEnrollmentEligibleCourse(courseId);

  // Verify active enrollment for this student.
  const enrollment = await findActiveEnrollment(auth.userId, course._id);
  if (!enrollment) {
    throw AppError.forbidden(LEARNING_PROGRESS_MESSAGES.ENROLLMENT_REQUIRED);
  }

  // Verify that the lecture belongs to this course.
  const lecture = course.lectures.find(
    (item) => item._id === lectureId.toLowerCase(),
  );

  if (!lecture) {
    throw AppError.notFound(LECTURE_MESSAGES.NOT_FOUND);
  }

  const enrollmentId = enrollment._id.toString();

  const progress = completed
    ? await markLectureCompleted({ enrollmentId, lectureId: lecture._id })
    : await markLectureIncomplete({ enrollmentId, lectureId: lecture._id });

  // Completing a lecture must create or update
  // a progress document successfully.
  if (completed && !progress) {
    throw AppError.conflict(LEARNING_PROGRESS_MESSAGES.UPDATE_FAILED);
  }

  // Only expose IDs belonging to the current curriculum.
  const currentLectureIds = new Set(course.lectures.map((item) => item._id));

  const completedLectureIds = [
    ...new Set(
      (progress?.completedLectureIds ?? [])
        .map((id) => id.toString())
        .filter((id) => currentLectureIds.has(id)),
    ),
  ];

  const isCompleted = completedLectureIds.includes(lecture._id);

  logger.info(
    {
      event: "learning_progress.lecture.updated",
      studentId: auth.userId,
      enrollmentId,
      courseId: course._id,
      lectureId: lecture._id,
      completed: isCompleted,
    },
    "Lecture progress updated successfully.",
  );

  return {
    courseId: course._id,
    lectureId: lecture._id,
    completed: isCompleted,
    completedLectureIds,
    updatedAt: progress?.updated_at.toISOString() ?? null,
  };
}

export default updateLectureProgress;
