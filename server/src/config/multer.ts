import { randomUUID } from "node:crypto";

import multer from "multer";

import { AppError } from "#app/lib/app-error";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import {
  MEDIA_LIMITS,
  MEDIA_MESSAGES,
  MEDIA_UPLOAD_FIELDS,
  MEDIA_UPLOAD_LIMITS,
  MEDIA_IMAGE_MIME_TYPES,
  MEDIA_VIDEO_MIME_TYPES,
} from "#app/modules/media/media.constants";

import type { MediaUploadOptions } from "#app/modules/media/media.types";

function createMediaUploader(directory: string, options: MediaUploadOptions) {
  const storage = multer.diskStorage({
    destination: directory,

    filename: (_req, _file, callback) => {
      callback(null, randomUUID());
    },
  });

  return multer({
    storage,

    limits: {
      fileSize: options.maxFileSize,
      files: MEDIA_UPLOAD_LIMITS.MAX_FILES,
      fields: MEDIA_UPLOAD_LIMITS.MAX_FIELDS,
      fieldSize: MEDIA_UPLOAD_LIMITS.MAX_FIELD_SIZE,
      fieldNameSize: MEDIA_UPLOAD_LIMITS.MAX_FIELD_NAME_SIZE,
      parts: MEDIA_UPLOAD_LIMITS.MAX_PARTS,
    },

    fileFilter: (_req, file, callback) => {
      if (!options.allowedMimeTypes.includes(file.mimetype)) {
        callback(
          new AppError({
            statusCode: HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE,
            code: ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
            message:
              options.kind === "image"
                ? MEDIA_MESSAGES.INVALID_IMAGE
                : MEDIA_MESSAGES.INVALID_VIDEO,
          }),
        );

        return;
      }

      callback(null, true);
    },
  }).single(options.fieldName);
}

export function createThumbnailUploader(directory: string) {
  return createMediaUploader(directory, {
    fieldName: MEDIA_UPLOAD_FIELDS.THUMBNAIL,
    kind: "image",
    maxFileSize: MEDIA_LIMITS.IMAGE_MAX_SIZE,
    allowedMimeTypes: MEDIA_IMAGE_MIME_TYPES,
  });
}

export function createVideoUploader(directory: string) {
  return createMediaUploader(directory, {
    fieldName: MEDIA_UPLOAD_FIELDS.VIDEO,
    kind: "video",
    maxFileSize: MEDIA_LIMITS.VIDEO_MAX_SIZE,
    allowedMimeTypes: MEDIA_VIDEO_MIME_TYPES,
  });
}
