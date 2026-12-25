import { AppError } from "#app/lib/app-error";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { findActiveEnrollment } from "#app/modules/enrollments/enrollment.repository";

import {
  assertStudent,
  getEnrollmentEligibleCourse,
} from "#app/modules/enrollments/utils/enrollment-eligibility";

import type { CourseProgressDTO } from "../learning-progress.types.js";
import { findLearningProgress } from "../learning-progress.repository.js";
import { LEARNING_PROGRESS_MESSAGES } from "../learning-progress.constants.js";

import { calculateCourseProgress } from "../utils/calculate-course-progress.js";

async function getCourseProgress(
  courseId: string,
  auth: AuthenticationContext,
): Promise<CourseProgressDTO> {
  assertStudent(auth);

  // Verify published course and active instructor.
  const course = await getEnrollmentEligibleCourse(courseId);

  // Verify active student enrollment.
  const enrollment = await findActiveEnrollment(auth.userId, course._id);
  if (!enrollment) {
    throw AppError.forbidden(LEARNING_PROGRESS_MESSAGES.ENROLLMENT_REQUIRED);
  }

  const enrollmentId = enrollment._id.toString();
  const progress = await findLearningProgress(enrollmentId);

  const calculatedProgress = calculateCourseProgress({
    lectureIds: course.lectures.map((lecture) => lecture._id),

    completedLectureIds:
      progress?.completedLectureIds.map((lectureId) => lectureId.toString()) ??
      [],
  });

  return {
    courseId: course._id,
    enrollmentId,
    ...calculatedProgress,
    updatedAt: progress?.updated_at.toISOString() ?? null,
  };
}

export default getCourseProgress;
