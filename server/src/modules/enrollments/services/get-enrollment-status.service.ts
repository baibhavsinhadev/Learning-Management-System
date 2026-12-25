import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import type { EnrollmentStatusDTO } from "../enrollment.types.js";
import { ENROLLMENT_STATUSES } from "../enrollment.constants.js";
import { findEnrollment } from "../enrollment.repository.js";
import { toEnrollmentDTO } from "../enrollment.mapper.js";

import {
  assertStudent,
  getEnrollmentEligibleCourse,
} from "../utils/enrollment-eligibility.js";

async function getEnrollmentStatus(
  courseId: string,
  auth: AuthenticationContext,
): Promise<EnrollmentStatusDTO> {
  assertStudent(auth);
  await getEnrollmentEligibleCourse(courseId);

  const enrollment = await findEnrollment(auth.userId, courseId);

  return {
    courseId,
    isEnrolled: enrollment?.status === ENROLLMENT_STATUSES.ACTIVE,
    enrollment: enrollment ? toEnrollmentDTO(enrollment) : null,
  };
}

export default getEnrollmentStatus;
