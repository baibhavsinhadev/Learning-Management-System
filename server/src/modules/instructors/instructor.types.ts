import type { COURSE_CURRENCY } from "#app/modules/courses/course.constants";

export interface InstructorCourseStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalLectures: number;
  totalDurationSeconds: number;
}

export interface InstructorEnrollmentStats {
  totalStudents: number;
  totalEnrollments: number;
  completedEnrollments: number;
  recordedRevenue: number;
}

export interface InstructorDashboardStatsDTO
  extends InstructorCourseStats, InstructorEnrollmentStats {
  incompleteEnrollments: number;
  completionRate: number;
  currency: typeof COURSE_CURRENCY;
}
