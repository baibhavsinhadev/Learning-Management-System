import { COURSE_PROGRESS_STATUSES } from "../learning-progress.constants.js";

import type {
  CalculateCourseProgressInput,
  CalculatedCourseProgress,
} from "../learning-progress.types.js";

export function calculateCourseProgress(
  input: CalculateCourseProgressInput,
): CalculatedCourseProgress {
  const lectureIds = [...new Set(input.lectureIds)];
  const completedIds = new Set(input.completedLectureIds);

  const completedLectureIds = lectureIds.filter((lectureId) =>
    completedIds.has(lectureId),
  );

  const totalLectures = lectureIds.length;
  const completedLecturesCount = completedLectureIds.length;
  const remainingLecturesCount = totalLectures - completedLecturesCount;

  const isCompleted =
    totalLectures > 0 && completedLecturesCount === totalLectures;

  const progressPercentage =
    totalLectures === 0
      ? 0
      : Math.round((completedLecturesCount / totalLectures) * 10_000) / 100;

  const status = isCompleted
    ? COURSE_PROGRESS_STATUSES.COMPLETED
    : completedLecturesCount > 0
      ? COURSE_PROGRESS_STATUSES.IN_PROGRESS
      : COURSE_PROGRESS_STATUSES.NOT_STARTED;

  const nextLectureId =
    lectureIds.find((lectureId) => !completedIds.has(lectureId)) ?? null;

  return {
    status,
    totalLectures,
    completedLecturesCount,
    remainingLecturesCount,
    progressPercentage,
    isCompleted,
    completedLectureIds,
    nextLectureId,
  };
}
