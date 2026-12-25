import type {
  IEnrollment,
  EnrollmentDTO,
  EnrolledCourseSource,
  EnrolledCourseDTO,
} from "./enrollment.types.js";

import { toCourseCatalogDTO } from "../courses/course.mapper.js";

export function toEnrollmentDTO(enrollment: IEnrollment): EnrollmentDTO {
  return {
    _id: enrollment._id.toString(),
    student: enrollment.student.toString(),
    course: enrollment.course.toString(),
    status: enrollment.status,
    source: enrollment.source,
    amountPaid: enrollment.amountPaid,
    currency: enrollment.currency,
    enrolledAt: enrollment.enrolledAt.toISOString(),
    revokedAt: enrollment.revokedAt?.toISOString() ?? null,
    created_at: enrollment.created_at.toISOString(),
    updated_at: enrollment.updated_at.toISOString(),
  };
}

export function toEnrolledCourseDTO(
  item: EnrolledCourseSource,
): EnrolledCourseDTO {
  return {
    enrollment: toEnrollmentDTO(item.enrollment),

    course: toCourseCatalogDTO(item.course),
  };
}
