import type {
  CalculateCourseProgressInput,
  CalculatedCourseProgress,
} from "../learning-progress.types.js";

export function calculateCourseProgress(
  input: CalculateCourseProgressInput,
): CalculatedCourseProgress {
  const lectureIds = [...new Set(input.lectureIds)];
  const completedIds = new Set(input.completedLectureIds);

  // Only count completed lectures that still
  // belong to the current curriculum.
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

  const nextLectureId =
    lectureIds.find((lectureId) => !completedIds.has(lectureId)) ?? null;

  return {
    totalLectures,
    completedLecturesCount,
    remainingLecturesCount,
    progressPercentage,
    isCompleted,
    completedLectureIds,
    nextLectureId,
  };
}
