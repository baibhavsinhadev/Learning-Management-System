export const USER_ROLES = {
  STUDENT: "student",
  INSTRUCTOR: "instructor",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const USER_ROLE_VALUES = [
  USER_ROLES.STUDENT,
  USER_ROLES.INSTRUCTOR,
  USER_ROLES.ADMIN,
] as const;

export const REGISTRATION_ROLES = [
  USER_ROLES.STUDENT,
  USER_ROLES.INSTRUCTOR,
] as const;

export type RegistrationRole = (typeof REGISTRATION_ROLES)[number];
