import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { INSTRUCTOR_MESSAGES } from "../instructor.constants.js";

import {
  getInstructorCourseStats,
  getInstructorEnrollmentStats,
} from "../instructor.repository.js";

import type { InstructorDashboardStatsDTO } from "../instructor.types.js";

import { toInstructorDashboardStatsDTO } from "../utils/dashboard-stats.mapper.js";

async function getDashboardStats(
  auth: AuthenticationContext,
): Promise<InstructorDashboardStatsDTO> {
  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden(INSTRUCTOR_MESSAGES.INSTRUCTOR_REQUIRED);
  }

  const instructorId = auth.userId;

  const [courseStats, enrollmentStats] = await Promise.all([
    getInstructorCourseStats(instructorId),
    getInstructorEnrollmentStats(instructorId),
  ]);

  return toInstructorDashboardStatsDTO(courseStats, enrollmentStats);
}

export default getDashboardStats;
