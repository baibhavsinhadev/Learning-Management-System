import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { getPagination } from "#app/utils/pagination";

import { findEnrolledCourses } from "../enrollment.repository.js";
import { toEnrolledCourseDTO } from "../enrollment.mapper.js";

import { assertStudent } from "../utils/enrollment-eligibility.js";

import type {
  EnrollmentQuery,
  EnrolledCourseServiceResult,
} from "../enrollment.types.js";

async function getEnrolledCourses(
  query: EnrollmentQuery,
  auth: AuthenticationContext,
): Promise<EnrolledCourseServiceResult> {
  assertStudent(auth);

  const { skip, limit } = getPagination(query);

  const { items, total } = await findEnrolledCourses({
    studentId: auth.userId,
    skip,
    limit,
  });

  return { items: items.map(toEnrolledCourseDTO), total };
}

export default getEnrolledCourses;
