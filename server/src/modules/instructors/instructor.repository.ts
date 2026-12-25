import type { Types } from "mongoose";

import mongoose from "#app/config/mongoose";

import { Course } from "#app/modules/courses/course.model";
import { Enrollment } from "#app/modules/enrollments/enrollment.model";

import type {
  InstructorCourseStats,
  InstructorEnrollmentStats,
  CourseEnrollmentStats,
  CourseStudentsOptions,
  CourseStudentsResult,
  MonthlyEnrollmentTrend,
} from "./instructor.types.js";

import {
  buildInstructorCourseStatsPipeline,
  buildInstructorEnrollmentStatsPipeline,
} from "./utils/dashboard-stats-pipeline.js";

import {
  buildCourseEnrollmentStatsPipeline,
  buildCourseStudentsPipeline,
  buildMonthlyEnrollmentPipeline,
} from "./utils/course-enrollment-pipeline.js";

export async function getInstructorCourseStats(
  instructorId: string,
): Promise<InstructorCourseStats> {
  if (!mongoose.isObjectIdOrHexString(instructorId)) {
    throw new TypeError("Invalid instructor ID.");
  }

  const [stats] = await Course.aggregate<InstructorCourseStats>(
    buildInstructorCourseStatsPipeline(instructorId),
  )
    .read("primary")
    .exec();

  return (
    stats ?? {
      totalCourses: 0,
      publishedCourses: 0,
      draftCourses: 0,
      totalLectures: 0,
      totalDurationSeconds: 0,
    }
  );
}

export async function getInstructorEnrollmentStats(
  instructorId: string,
): Promise<InstructorEnrollmentStats> {
  if (!mongoose.isObjectIdOrHexString(instructorId)) {
    throw new TypeError("Invalid instructor ID.");
  }

  const [stats] = await Course.aggregate<InstructorEnrollmentStats>(
    buildInstructorEnrollmentStatsPipeline(instructorId),
  )
    .read("primary")
    .exec();

  return (
    stats ?? {
      totalStudents: 0,
      totalEnrollments: 0,
      completedEnrollments: 0,
      recordedRevenue: 0,
    }
  );
}

export async function getCourseEnrollmentStats(
  courseId: string,
  lectureIds: Types.ObjectId[],
): Promise<CourseEnrollmentStats> {
  if (!mongoose.isObjectIdOrHexString(courseId)) {
    throw new TypeError("Invalid course ID.");
  }

  const [stats] = await Enrollment.aggregate<CourseEnrollmentStats>(
    buildCourseEnrollmentStatsPipeline(courseId, lectureIds),
  )
    .read("primary")
    .exec();

  return (
    stats ?? {
      totalEnrollments: 0,
      activeEnrollments: 0,
      revokedEnrollments: 0,
      notStartedEnrollments: 0,
      inProgressEnrollments: 0,
      completedEnrollments: 0,
      averageProgress: 0,
      recordedRevenue: 0,
    }
  );
}

export async function getCourseStudents(
  options: CourseStudentsOptions,
): Promise<CourseStudentsResult> {
  if (!mongoose.isObjectIdOrHexString(options.courseId)) {
    throw new TypeError("Invalid course ID.");
  }

  const [result] = await Enrollment.aggregate<CourseStudentsResult>(
    buildCourseStudentsPipeline(options),
  )
    .read("primary")
    .exec();

  return result ?? { items: [], total: 0 };
}

export async function getMonthlyEnrollments(
  courseId: string,
  startDate: Date,
  endDate: Date,
): Promise<MonthlyEnrollmentTrend[]> {
  if (!mongoose.isObjectIdOrHexString(courseId)) {
    throw new TypeError("Invalid course ID.");
  }

  return Enrollment.aggregate<MonthlyEnrollmentTrend>(
    buildMonthlyEnrollmentPipeline(courseId, startDate, endDate),
  )
    .read("primary")
    .exec();
}
