import { toInstructorLectureDTO } from "#app/modules/courses/course.mapper";

import type { ICourseLecture, LectureMutationResult } from "./lecture.types.js";

export function toLectureMutationResult(
  lectures: readonly ICourseLecture[],
): LectureMutationResult {
  const mappedLectures = lectures.map(toInstructorLectureDTO);

  const totalDurationSeconds = mappedLectures.reduce(
    (total, lecture) => total + lecture.durationSeconds,
    0,
  );

  return {
    lectures: mappedLectures,
    lectureCount: mappedLectures.length,
    totalDurationSeconds,
  };
}
