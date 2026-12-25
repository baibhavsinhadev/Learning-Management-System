export const MEDIA_RESOURCE_TYPES = {
  IMAGE: "image",
  VIDEO: "video",
} as const;

export const MEDIA_DELIVERY_TYPES = {
  PUBLIC: "upload",
  AUTHENTICATED: "authenticated",
} as const;

export const MEDIA_FOLDERS = {
  COURSE_THUMBNAILS: "greatskills/courses/thumbnails",
  LECTURE_VIDEOS: "greatskills/courses/lectures",
} as const;

export const MEDIA_LIMITS = {
  IMAGE_MAX_SIZE: 5 * 1024 * 1024,
  VIDEO_MAX_SIZE: 100 * 1024 * 1024,
  IMAGE_MAX_WIDTH: 1920,
  IMAGE_MAX_HEIGHT: 1080,
} as const;

export const MEDIA_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MEDIA_VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;

export const MEDIA_MESSAGES = {
  IMAGE_UPLOAD_SUCCESS: "Image uploaded successfully.",
  VIDEO_UPLOAD_SUCCESS: "Video uploaded successfully.",

  UPLOAD_FAILED: "Unable to upload media.",
  DELETE_FAILED: "Unable to delete media.",

  INVALID_IMAGE: "Unsupported image file.",
  INVALID_VIDEO: "Unsupported video file.",
  INVALID_DURATION: "Invalid video duration.",

  FILE_REQUIRED: "A media file is required.",
  FILE_TOO_LARGE: "The uploaded file exceeds the allowed size.",

  INVALID_FILE_CONTENT: "The uploaded file content is invalid.",
  UNEXPECTED_FILE: "An unexpected file was provided.",

  INVALID_MULTIPART: "Invalid multipart form data.",
  INVALID_BOOLEAN: "Free preview must be true or false.",

  TEMP_STORAGE_FAILED: "Unable to prepare temporary upload storage.",
  PLAYBACK_URL_FAILED: "Unable to prepare lecture playback.",
} as const;

export const MEDIA_UPLOAD_FIELDS = {
  THUMBNAIL: "thumbnail",
  VIDEO: "video",
} as const;

export const MEDIA_UPLOAD_LIMITS = {
  MAX_FILES: 1,
  MAX_FIELDS: 5,
  MAX_FIELD_SIZE: 16 * 1024,
  MAX_FIELD_NAME_SIZE: 100,
  MAX_PARTS: 6,
} as const;

export const MEDIA_TEMP_DIRECTORY_PREFIX = "greatskills-upload-";
export const MEDIA_CLEANUP_MODEL_NAME = "MediaCleanup";
export const MEDIA_CLEANUP_COLLECTION = "media_cleanup_jobs";

export const MEDIA_CLEANUP_STATUSES = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
} as const;

export const MEDIA_CLEANUP_STATUS_VALUES = [
  MEDIA_CLEANUP_STATUSES.PENDING,
  MEDIA_CLEANUP_STATUSES.PROCESSING,
  MEDIA_CLEANUP_STATUSES.COMPLETED,
  MEDIA_CLEANUP_STATUSES.FAILED,
] as const;

export const MEDIA_CLEANUP_CONFIG = {
  MAX_ATTEMPTS: 10,
  POLL_INTERVAL_MS: 30_000,
  INITIAL_RETRY_DELAY_MS: 60_000,
  MAX_RETRY_DELAY_MS: 24 * 60 * 60 * 1000,
  PROCESSING_TIMEOUT_MS: 10 * 60 * 1000,
  BATCH_SIZE: 10,
  COMPLETED_RETENTION_SECONDS: 7 * 24 * 60 * 60,
} as const;

export const MEDIA_UPLOAD_INTENT_MODEL_NAME = "MediaUploadIntent";
export const MEDIA_UPLOAD_INTENT_COLLECTION = "media_upload_intents";

export const MEDIA_UPLOAD_INTENT_STATUSES = {
  PENDING: "pending",
  UPLOADED: "uploaded",
  COMMITTED: "committed",
  ABANDONED: "abandoned",
  CLEANED: "cleaned",
} as const;

export const MEDIA_UPLOAD_INTENT_STATUS_VALUES = Object.values(
  MEDIA_UPLOAD_INTENT_STATUSES,
);

export const MEDIA_UPLOAD_PURPOSES = {
  COURSE_THUMBNAIL: "course_thumbnail",
  LECTURE_CREATION: "lecture_creation",
  LECTURE_REPLACEMENT: "lecture_replacement",
} as const;

export const MEDIA_UPLOAD_PURPOSE_VALUES = Object.values(MEDIA_UPLOAD_PURPOSES);

export const MEDIA_UPLOAD_INTENT_CONFIG = {
  LEASE_DURATION_MS: 30 * 60 * 1000,
  TERMINAL_RETENTION_SECONDS: 30 * 24 * 60 * 60,

  RECONCILIATION_INTERVAL_MS: 60 * 1000,
  RECONCILIATION_BATCH_SIZE: 10,
  RECONCILIATION_GRACE_PERIOD_MS: 15 * 60 * 1000,
  RECONCILIATION_RECHECK_INTERVAL_MS: 24 * 60 * 60 * 1000,
  RECONCILIATION_INITIAL_RETRY_MS: 60 * 1000,
  RECONCILIATION_MAX_RETRY_MS: 60 * 60 * 1000,
  RECONCILIATION_LOCK_DURATION_MS: 10 * 60 * 1000,
} as const;

export const MEDIA_TEMP_CONFIG = {
  ROOT_DIRECTORY: "greatskills-media-uploads-v1",
  STALE_DIRECTORY_AGE_MS: 60 * 60 * 1000,
  RECOVERY_INTERVAL_MS: 15 * 60 * 1000,
  RECOVERY_BATCH_SIZE: 100,
} as const;

export const MEDIA_PLAYBACK_CONFIG = {
  URL_TTL_SECONDS: 15 * 60,
  SUPPORTED_FORMATS: ["mp4", "webm", "mov"],
} as const;
