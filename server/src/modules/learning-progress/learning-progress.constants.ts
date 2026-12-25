export const LEARNING_PROGRESS_MODEL_NAME = "LearningProgress";
export const LEARNING_PROGRESS_COLLECTION = "learning_progress";

export const LEARNING_PROGRESS_LIMITS = {
  MAX_COMPLETED_LECTURES: 200,
} as const;

export const LEARNING_PROGRESS_MESSAGES = {
  NOT_FOUND: "Learning progress not found.",
  PROGRESS_SUCCESS: "Learning progress retrieved successfully.",
  LECTURE_COMPLETED: "Lecture marked as completed successfully.",
  LECTURE_INCOMPLETE: "Lecture marked as incomplete successfully.",

  ENROLLMENT_REQUIRED:
    "An active enrollment is required to track learning progress.",

  INVALID_LECTURE: "The lecture does not belong to this course.",
  UPDATE_FAILED: "Unable to update learning progress.",
  COURSE_COMPLETED: "Course completed successfully.",
  COURSE_REOPENED: "Course marked as incomplete successfully.",
} as const;

export const COURSE_PROGRESS_STATUSES = {
  NOT_STARTED: "not_started",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
} as const;

export const COURSE_COMPLETION_TRANSITIONS = {
  NONE: "none",
  COMPLETED: "completed",
  REOPENED: "reopened",
} as const;
