import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { ENROLLMENT_MESSAGES } from "../enrollment.constants.js";

import {
  findEnrollment,
  createFreeEnrollment,
} from "../enrollment.repository.js";

import { toEnrollmentDTO } from "../enrollment.mapper.js";

import type { EnrollmentResult } from "../enrollment.types.js";

import {
  assertStudent,
  assertActiveEnrollment,
  getEnrollmentEligibleCourse,
} from "../utils/enrollment-eligibility.js";

import { isDuplicateEnrollmentError } from "../utils/is-duplicate-enrollment.js";

async function enrollFreeCourse(
  courseId: string,
  auth: AuthenticationContext,
): Promise<EnrollmentResult> {
  assertStudent(auth);

  const studentId = auth.userId;
  
  const course = await getEnrollmentEligibleCourse(courseId);
  const existingEnrollment = await findEnrollment(studentId, courseId);

  // Existing enrollment takes precedence
  // over the current course price.
  if (existingEnrollment) {
    assertActiveEnrollment(existingEnrollment);

    return {
      enrollment: toEnrollmentDTO(existingEnrollment),
      created: false,
    };
  }

  // Paid courses require verified payment.
  if (course.price !== 0) {
    throw AppError.forbidden(ENROLLMENT_MESSAGES.PAYMENT_REQUIRED);
  }

  try {
    const enrollment = await createFreeEnrollment({
      studentId,
      courseId,
    });

    getLogger().info(
      {
        event: "enrollment.free.created",
        enrollmentId: enrollment._id.toString(),
        studentId,
        courseId,
      },
      ENROLLMENT_MESSAGES.ENROLLMENT_SUCCESS,
    );

    return {
      enrollment: toEnrollmentDTO(enrollment),
      created: true,
    };
  } catch (error: unknown) {
    if (!isDuplicateEnrollmentError(error)) {
      throw error;
    }

    // Another concurrent request may have
    // created the enrollment first.
    const concurrentEnrollment = await findEnrollment(studentId, courseId);

    if (!concurrentEnrollment) {
      throw AppError.conflict(ENROLLMENT_MESSAGES.ENROLLMENT_CONFLICT);
    }

    assertActiveEnrollment(concurrentEnrollment);

    return {
      enrollment: toEnrollmentDTO(concurrentEnrollment),
      created: false,
    };
  }
}

export default enrollFreeCourse;
