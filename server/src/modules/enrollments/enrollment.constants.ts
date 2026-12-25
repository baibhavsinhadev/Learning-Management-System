export const ENROLLMENT_MODEL_NAME = "Enrollment";
export const ENROLLMENT_COLLECTION = "enrollments";

export const ENROLLMENT_STATUSES = {
  ACTIVE: "active",
  REVOKED: "revoked",
} as const;

export const ENROLLMENT_STATUS_VALUES = [
  ENROLLMENT_STATUSES.ACTIVE,
  ENROLLMENT_STATUSES.REVOKED,
] as const;

export const ENROLLMENT_SOURCES = {
  FREE: "free",
  STRIPE: "stripe",
} as const;

export const ENROLLMENT_SOURCE_VALUES = [
  ENROLLMENT_SOURCES.FREE,
  ENROLLMENT_SOURCES.STRIPE,
] as const;

export const ENROLLMENT_MESSAGES = {
  NOT_FOUND: "Enrollment not found.",
  ALREADY_ENROLLED: "You are already enrolled in this course.",
  ENROLLMENT_SUCCESS: "Successfully enrolled in the course.",
  PAYMENT_REQUIRED: "Payment is required to enroll in this course.",
  COURSE_UNAVAILABLE: "This course is not available for enrollment.",

  ACCESS_REVOKED: "Your access to this course has been revoked.",
  ACCESS_REQUIRED: "You must enroll in this course to access its content.",

  STATUS_SUCCESS: "Enrollment status retrieved successfully.",
  STUDENT_REQUIRED: "Only students can enroll in courses.",
  ENROLLMENT_CONFLICT: "Unable to resolve the enrollment. Please try again.",

  ENROLLED_COURSES_SUCCESS: "Enrolled courses retrieved successfully.",
} as const;
