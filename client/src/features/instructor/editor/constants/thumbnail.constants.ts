export const THUMBNAIL_CONFIG = {
  MAX_SIZE_MB: 5,
  MAX_SIZE_BYTES: 5 * 1024 * 1024,

  MIME_TYPES: ["image/jpeg", "image/png", "image/webp"],

  RECOMMENDED_WIDTH: 1280,
  RECOMMENDED_HEIGHT: 720,
} as const;

export const THUMBNAIL_MESSAGES = {
  INVALID_TYPE: "Please select a JPEG, PNG or WebP image.",
  INVALID_SIZE: "Thumbnail size must not exceed 5 MiB.",

  EMPTY_FILE: "The selected image is empty.",

  UPLOAD_SUCCESS: "Thumbnail uploaded successfully.",
  REPLACE_SUCCESS: "Thumbnail replaced successfully.",
  REMOVE_SUCCESS: "Thumbnail removed successfully.",

  UPLOAD_FAILED: "Unable to upload thumbnail.",
  REMOVE_FAILED: "Unable to remove thumbnail.",

  PUBLISHED_REMOVE_FORBIDDEN: "Published courses must have a thumbnail.",
} as const;
