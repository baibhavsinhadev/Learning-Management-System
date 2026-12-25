import type { Types } from "mongoose";
import type { z } from "zod";

import type { COURSE_CURRENCY } from "#app/modules/courses/course.constants";

import type { EnrollmentStatus } from "#app/modules/enrollments/enrollment.types";

import type { CourseProgressStatus } from "#app/modules/learning-progress/learning-progress.types";

import type { courseStudentsQuerySchema } from "#app/modules/instructors/validation/index";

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

export interface CourseEnrollmentStats {
  totalEnrollments: number;
  activeEnrollments: number;
  revokedEnrollments: number;
  notStartedEnrollments: number;
  inProgressEnrollments: number;
  completedEnrollments: number;
  averageProgress: number;
  recordedRevenue: number;
}

export interface MonthlyEnrollmentTrend {
  month: string;
  enrollments: number;
}

export interface InstructorCourseAnalyticsDTO extends CourseEnrollmentStats {
  courseId: string;
  courseTitle: string;
  totalLectures: number;
  completionRate: number;
  currency: typeof COURSE_CURRENCY;
  monthlyEnrollments: MonthlyEnrollmentTrend[];
}

export type CourseStudentsQuery = z.output<typeof courseStudentsQuerySchema>;

export interface CourseStudentsOptions {
  courseId: string;
  lectureIds: Types.ObjectId[];
  status: CourseStudentsQuery["status"];
  skip: number;
  limit: number;
}

export interface CourseStudentSource {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  studentName: string | null;
  status: EnrollmentStatus;
  enrolledAt: Date;
  revokedAt: Date | null;
  completedLectureIds: Types.ObjectId[];
}

export interface CourseStudentDTO {
  enrollmentId: string;
  studentId: string;
  studentName: string | null;
  status: EnrollmentStatus;
  enrolledAt: string;
  revokedAt: string | null;

  progress: {
    status: CourseProgressStatus;
    totalLectures: number;
    completedLecturesCount: number;
    progressPercentage: number;
    isCompleted: boolean;
  };
}

export interface CourseStudentsResult {
  items: CourseStudentSource[];
  total: number;
}
