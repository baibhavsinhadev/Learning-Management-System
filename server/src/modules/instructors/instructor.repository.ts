import mongoose from "#app/config/mongoose";

import { Course } from "#app/modules/courses/course.model";

import type {
  InstructorCourseStats,
  InstructorEnrollmentStats,
} from "./instructor.types.js";

import {
  buildInstructorCourseStatsPipeline,
  buildInstructorEnrollmentStatsPipeline,
} from "./utils/dashboard-stats-pipeline.js";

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
