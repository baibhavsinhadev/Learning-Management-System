import { fileTypeFromFile } from "file-type";

import { AppError } from "#app/lib/app-error";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import {
  MEDIA_IMAGE_MIME_TYPES,
  MEDIA_VIDEO_MIME_TYPES,
  MEDIA_MESSAGES,
} from "../media.constants.js";

import type { MediaUploadKind } from "../media.types.js";

export async function validateFileContent(
  file: Express.Multer.File,
  kind: MediaUploadKind,
): Promise<void> {
  const allowedMimeTypes: readonly string[] =
    kind === "image" ? MEDIA_IMAGE_MIME_TYPES : MEDIA_VIDEO_MIME_TYPES;

  const detectedType = await fileTypeFromFile(file.path).catch(
    (error: unknown) => {
      if (error instanceof Error && error.name === "EndOfStreamError") {
        return undefined;
      }

      throw error;
    },
  );

  if (
    file.size === 0 ||
    !detectedType ||
    !allowedMimeTypes.includes(detectedType.mime) ||
    detectedType.mime !== file.mimetype
  ) {
    throw new AppError({
      statusCode: HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE,
      code: ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
      message: MEDIA_MESSAGES.INVALID_FILE_CONTENT,
    });
  }
}
