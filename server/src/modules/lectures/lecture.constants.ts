import { COURSE_LIMITS } from "../courses/course.constants.js";

export const LECTURE_LIMITS = {
  TITLE_MIN_LENGTH: 3,
  TITLE_MAX_LENGTH: COURSE_LIMITS.LECTURE_TITLE_MAX_LENGTH,

  DURATION_MIN_SECONDS: 1,
  DURATION_MAX_SECONDS: 86400,

  MAX_PER_COURSE: COURSE_LIMITS.MAX_LECTURES,
} as const;

export const LECTURE_MESSAGES = {
  NOT_FOUND: "Lecture not found.",

  CREATION_SUCCESS: "Lecture created successfully.",
  UPDATE_SUCCESS: "Lecture updated successfully.",
  DELETION_SUCCESS: "Lecture deleted successfully.",
  REORDER_SUCCESS: "Lectures reordered successfully.",

  LIMIT_REACHED: "The maximum number of lectures has been reached.",

  INVALID_ORDER:
    "The lecture order must contain every existing lecture exactly once.",

  PREVIEW_NOT_AVAILABLE: "This lecture is not available for free preview.",
  MEDIA_NOT_AVAILABLE: "Lecture media is not available.",

  UPDATE_CONFLICT: "The curriculum has changed. Please try again.",

  INVALID_MEDIA: "Invalid lecture media metadata.",

  CREATION_CONFLICT:
    "Unable to add the lecture because the curriculum has changed.",

  PUBLISHED_DELETE_FORBIDDEN:
    "Lectures cannot be deleted from published courses.",

  DELETION_CONFLICT:
    "Unable to delete the lecture because the curriculum has changed.",

  INVALID_UPDATE: "Invalid lecture update metadata.",

  VIDEO_REPLACEMENT_SUCCESS: "Lecture video replaced successfully.",

  VIDEO_REPLACEMENT_CONFLICT:
    "The lecture video has changed. Please try again.",

  VIDEO_UPLOAD_FAILED: "Unable to upload the lecture video.",

  UNEXPECTED_VIDEO_FIELDS:
    "Video replacement does not accept additional fields.",

  REORDER_CONFLICT:
    "The curriculum has changed. Refresh the course and try reordering again.",

  PLAYBACK_SUCCESS: "Lecture playback authorized successfully.",
  PLAYBACK_FORBIDDEN: "You do not have access to this lecture.",
} as const;
