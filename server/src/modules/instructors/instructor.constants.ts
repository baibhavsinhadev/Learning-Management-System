export const INSTRUCTOR_MESSAGES = {
  DASHBOARD_STATS_SUCCESS:
    "Instructor dashboard statistics retrieved successfully.",

  INSTRUCTOR_REQUIRED: "Only instructors can access instructor statistics.",
  COURSE_STATS_SUCCESS: "Course enrollment statistics retrieved successfully.",
  COURSE_STUDENTS_SUCCESS: "Course students retrieved successfully.",
} as const;

export const INSTRUCTOR_ANALYTICS_CONFIG = {
  TREND_MONTHS: 6,
} as const;

export const COURSE_STUDENT_FILTERS = ["all", "active", "revoked"] as const;
