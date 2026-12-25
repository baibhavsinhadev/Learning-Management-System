import { COURSE_CURRENCY } from "#app/modules/courses/course.constants";

import type {
  InstructorCourseStats,
  InstructorEnrollmentStats,
  InstructorDashboardStatsDTO,
} from "../instructor.types.js";

export function toInstructorDashboardStatsDTO(
  courseStats: InstructorCourseStats,
  enrollmentStats: InstructorEnrollmentStats,
): InstructorDashboardStatsDTO {
  const { totalEnrollments, completedEnrollments } = enrollmentStats;

  const incompleteEnrollments = totalEnrollments - completedEnrollments;

  const completionRate =
    totalEnrollments === 0
      ? 0
      : Math.round((completedEnrollments / totalEnrollments) * 10_000) / 100;

  return {
    ...courseStats,
    ...enrollmentStats,
    incompleteEnrollments,
    completionRate,
    currency: COURSE_CURRENCY,
  };
}
