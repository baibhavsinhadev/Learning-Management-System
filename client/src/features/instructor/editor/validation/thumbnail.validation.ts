import {
  THUMBNAIL_CONFIG,
  THUMBNAIL_MESSAGES,
} from "../constants/thumbnail.constants";

export function validateThumbnail(file: File): string | null {
  if (file.size === 0) {
    return THUMBNAIL_MESSAGES.EMPTY_FILE;
  }

  const isSupportedType = THUMBNAIL_CONFIG.MIME_TYPES.some(
    (mimeType) => mimeType === file.type,
  );

  if (!isSupportedType) {
    return THUMBNAIL_MESSAGES.INVALID_TYPE;
  }

  if (file.size > THUMBNAIL_CONFIG.MAX_SIZE_BYTES) {
    return THUMBNAIL_MESSAGES.INVALID_SIZE;
  }

  return null;
}
