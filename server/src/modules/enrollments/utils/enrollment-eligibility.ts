import { USER_ROLES } from "#app/constants/roles.constants";
import { AppError } from "#app/lib/app-error";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import getPublishedCourseDetails from "#app/modules/courses/services/get-course.service";

import {
  ENROLLMENT_MESSAGES,
  ENROLLMENT_STATUSES,
} from "../enrollment.constants.js";

import type { IEnrollment } from "../enrollment.types.js";

export function assertStudent(auth: AuthenticationContext): void {
  if (auth.user.role !== USER_ROLES.STUDENT) {
    throw AppError.forbidden(ENROLLMENT_MESSAGES.STUDENT_REQUIRED);
  }
}

export async function getEnrollmentEligibleCourse(courseId: string) {
  return getPublishedCourseDetails(courseId);
}

export function assertActiveEnrollment(enrollment: IEnrollment): void {
  if (enrollment.status !== ENROLLMENT_STATUSES.ACTIVE) {
    throw AppError.forbidden(ENROLLMENT_MESSAGES.ACCESS_REVOKED);
  }
}
