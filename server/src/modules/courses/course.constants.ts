export const COURSE_MODEL_NAME = "Course";
export const COURSE_COLLECTION = "courses";

export const COURSE_LEVELS = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
} as const;

export const COURSE_LEVEL_VALUES = [
  COURSE_LEVELS.BEGINNER,
  COURSE_LEVELS.INTERMEDIATE,
  COURSE_LEVELS.ADVANCED,
] as const;

export const COURSE_STATUSES = {
  DRAFT: "draft",
  PUBLISHED: "published",
} as const;

export const COURSE_STATUS_VALUES = [
  COURSE_STATUSES.DRAFT,
  COURSE_STATUSES.PUBLISHED,
] as const;

export const COURSE_LIMITS = {
  TITLE_MIN_LENGTH: 5,
  TITLE_MAX_LENGTH: 150,

  DESCRIPTION_MIN_LENGTH: 20,
  DESCRIPTION_MAX_LENGTH: 10_000,

  CATEGORY_MIN_LENGTH: 2,
  CATEGORY_MAX_LENGTH: 80,

  PRICE_MIN: 0,
  PRICE_MAX: 1_000_000,

  LECTURE_TITLE_MAX_LENGTH: 150,
  MAX_LECTURES: 200,

  MEDIA_URL_MAX_LENGTH: 2048,
  MEDIA_PUBLIC_ID_MAX_LENGTH: 255,
} as const;

export const COURSE_CURRENCY = "USD" as const;

export const COURSE_SORT_OPTIONS = {
  NEWEST: "newest",
  OLDEST: "oldest",
  PRICE_ASC: "price_asc",
  PRICE_DESC: "price_desc",
  TITLE_ASC: "title_asc",
} as const;

export const COURSE_SORT_VALUES = [
  COURSE_SORT_OPTIONS.NEWEST,
  COURSE_SORT_OPTIONS.OLDEST,
  COURSE_SORT_OPTIONS.PRICE_ASC,
  COURSE_SORT_OPTIONS.PRICE_DESC,
  COURSE_SORT_OPTIONS.TITLE_ASC,
] as const;

export const COURSE_QUERY_LIMITS = {
  SEARCH_MAX_LENGTH: 100,
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  MAX_PAGE: 10_000,
  MAX_LIMIT: 100,
} as const;

export const COURSE_MESSAGES = {
  CREATION_SUCCESS: "Course created successfully.",
  UPDATE_SUCCESS: "Course updated successfully.",
  DELETION_SUCCESS: "Course deleted successfully.",

  NOT_FOUND: "Course not found.",

  PUBLISHED_DELETE_FORBIDDEN: "Published courses cannot be deleted.",
  MEDIA_DELETE_FORBIDDEN: "Courses containing media cannot be deleted yet.",

  DELETION_CONFLICT: "The course has changed. Please try again.",

  DETAIL_SUCCESS: "Course details retrieved successfully.",
  CATALOG_SUCCESS: "Courses retrieved successfully.",
  CATEGORIES_SUCCESS: "Course categories retrieved successfully.",
  INSTRUCTOR_CATALOG_SUCCESS: "Instructor courses retrieved successfully.",

  INSTRUCTOR_DETAIL_SUCCESS:
    "Instructor course details retrieved successfully.",

  THUMBNAIL_UPLOAD_SUCCESS: "Course thumbnail uploaded successfully.",
  THUMBNAIL_DELETE_SUCCESS: "Course thumbnail removed successfully.",
  THUMBNAIL_NOT_FOUND: "Course thumbnail not found.",

  THUMBNAIL_UPDATE_CONFLICT:
    "The course thumbnail has changed. Please try again.",

  PUBLISHED_THUMBNAIL_DELETE_FORBIDDEN:
    "Published courses must have a thumbnail.",

  PUBLISH_SUCCESS: "Course published successfully.",

  PUBLISH_THUMBNAIL_REQUIRED: "Upload a course thumbnail before publishing.",
  PUBLISH_LECTURES_REQUIRED: "Add at least one lecture before publishing.",
  PUBLISH_VIDEO_REQUIRED: "Every lecture must contain a valid video.",

  PUBLISH_CONFLICT:
    "The course changed during publication. Refresh and try again.",
} as const;

export const COURSE_PUBLIC_LECTURE_FIELDS = [
  "lectures._id",
  "lectures.title",
  "lectures.durationSeconds",
  "lectures.freePreview",
].join(" ");
