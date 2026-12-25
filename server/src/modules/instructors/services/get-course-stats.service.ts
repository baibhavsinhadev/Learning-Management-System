import { COURSE_CURRENCY } from "#app/modules/courses/course.constants";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import {
  getCourseEnrollmentStats,
  getMonthlyEnrollments,
} from "../instructor.repository.js";

import type { InstructorCourseAnalyticsDTO } from "../instructor.types.js";

import { getOwnedAnalyticsCourse } from "../utils/course-analytics-access.js";

import {
  fillMonthlyEnrollmentTrends,
  getMonthlyTrendRange,
} from "../utils/monthly-enrollment-trends.js";

async function getCourseStats(
  courseId: string,
  auth: AuthenticationContext,
): Promise<InstructorCourseAnalyticsDTO> {
  const course = await getOwnedAnalyticsCourse(courseId, auth);
  const normalizedCourseId = course._id.toString();
  const lectureIds = course.lectures.map((lecture) => lecture._id);
  const now = new Date();

  const { startDate, endDate } = getMonthlyTrendRange(now);

  const [stats, monthlyRecords] = await Promise.all([
    getCourseEnrollmentStats(normalizedCourseId, lectureIds),
    getMonthlyEnrollments(normalizedCourseId, startDate, endDate),
  ]);

  const completionRate =
    stats.activeEnrollments === 0
      ? 0
      : Math.round(
          (stats.completedEnrollments / stats.activeEnrollments) * 10_000,
        ) / 100;

  return {
    courseId: normalizedCourseId,
    courseTitle: course.title,
    totalLectures: new Set(lectureIds.map((id) => id.toString())).size,
    ...stats,
    averageProgress: Math.round(stats.averageProgress * 100) / 100,
    completionRate,
    currency: COURSE_CURRENCY,
    monthlyEnrollments: fillMonthlyEnrollmentTrends(monthlyRecords, now),
  };
}

export default getCourseStats;
