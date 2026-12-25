import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { LECTURE_MESSAGES } from "#app/modules/lectures/lecture.constants";

import { findActiveEnrollment } from "#app/modules/enrollments/enrollment.repository";

import {
  assertStudent,
  getEnrollmentEligibleCourse,
} from "#app/modules/enrollments/utils/enrollment-eligibility";

import {
  COURSE_COMPLETION_TRANSITIONS,
  LEARNING_PROGRESS_MESSAGES,
} from "../learning-progress.constants.js";

import { setLectureCompletion } from "../learning-progress.repository.js";

import type {
  CourseProgressDTO,
  LectureProgressDTO,
  UpdateLectureProgressInput,
} from "../learning-progress.types.js";

import { calculateCourseProgress } from "../utils/calculate-course-progress.js";
import { resolveCompletionTransition } from "../utils/resolve-completion-transition.js";

async function updateLectureProgress(
  input: UpdateLectureProgressInput,
  auth: AuthenticationContext,
): Promise<LectureProgressDTO> {
  assertStudent(auth);

  const logger = getLogger();

  const { courseId, lectureId, completed } = input;

  const course = await getEnrollmentEligibleCourse(courseId);
  const enrollment = await findActiveEnrollment(auth.userId, course._id);

  if (!enrollment) {
    throw AppError.forbidden(LEARNING_PROGRESS_MESSAGES.ENROLLMENT_REQUIRED);
  }

  const lecture = course.lectures.find(
    (item) => item._id === lectureId.toLowerCase(),
  );

  if (!lecture) {
    throw AppError.notFound(LECTURE_MESSAGES.NOT_FOUND);
  }

  const enrollmentId = enrollment._id.toString();
  const lectureIds = course.lectures.map((item) => item._id);

  const mutation = await setLectureCompletion({
    enrollmentId,
    lectureId: lecture._id,
    completed,
  });

  if (!mutation) {
    throw AppError.conflict(LEARNING_PROGRESS_MESSAGES.UPDATE_FAILED);
  }

  const previousProgress = calculateCourseProgress({
    lectureIds,

    completedLectureIds:
      mutation.before?.completedLectureIds.map((id) => id.toString()) ?? [],
  });

  const currentProgress = calculateCourseProgress({
    lectureIds,

    completedLectureIds:
      mutation.after?.completedLectureIds.map((id) => id.toString()) ?? [],
  });

  const completionTransition = resolveCompletionTransition(
    previousProgress.isCompleted,
    currentProgress.isCompleted,
  );

  const updatedAt = mutation.after?.updated_at.toISOString() ?? null;

  const isLectureCompleted = currentProgress.completedLectureIds.includes(
    lecture._id,
  );

  const progress: CourseProgressDTO = {
    courseId: course._id,
    enrollmentId,
    ...currentProgress,
    updatedAt,
  };

  logger.info(
    {
      event: "learning_progress.lecture.updated",
      studentId: auth.userId,
      enrollmentId,
      courseId: course._id,
      lectureId: lecture._id,
      completed: isLectureCompleted,
      progressPercentage: progress.progressPercentage,
    },
    "Lecture progress updated successfully.",
  );

  if (completionTransition === COURSE_COMPLETION_TRANSITIONS.COMPLETED) {
    logger.info(
      {
        event: "learning_progress.course.completed",
        studentId: auth.userId,
        enrollmentId,
        courseId: course._id,
        totalLectures: progress.totalLectures,
      },
      LEARNING_PROGRESS_MESSAGES.COURSE_COMPLETED,
    );
  }

  if (completionTransition === COURSE_COMPLETION_TRANSITIONS.REOPENED) {
    logger.info(
      {
        event: "learning_progress.course.reopened",
        studentId: auth.userId,
        enrollmentId,
        courseId: course._id,
        progressPercentage: progress.progressPercentage,
      },
      LEARNING_PROGRESS_MESSAGES.COURSE_REOPENED,
    );
  }

  return {
    courseId: course._id,
    lectureId: lecture._id,
    completed: isLectureCompleted,
    completedLectureIds: currentProgress.completedLectureIds,
    updatedAt,
    completionTransition,
    progress,
  };
}

export default updateLectureProgress;
