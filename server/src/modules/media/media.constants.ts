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
