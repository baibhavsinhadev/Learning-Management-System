import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import multer from "multer";

import type { RequestHandler, Request, Response } from "express";

import {
  createThumbnailUploader,
  createVideoUploader,
} from "#app/config/multer";

import { AppError } from "#app/lib/app-error";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import {
  MEDIA_MESSAGES,
  MEDIA_TEMP_DIRECTORY_PREFIX,
} from "#app/modules/media/media.constants";

import type { MediaUploadKind } from "#app/modules/media/media.types";

import { validateFileContent } from "#app/modules/media/utils/validate-file";
import { cleanupUploadDirectory } from "#app/modules/media/utils/cleanup-file";

function normalizeUploadError(error: unknown): unknown {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return new AppError({
        statusCode: HTTP_STATUS.PAYLOAD_TOO_LARGE,
        code: ERROR_CODES.PAYLOAD_TOO_LARGE,
        message: MEDIA_MESSAGES.FILE_TOO_LARGE,
      });
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return AppError.badRequest(MEDIA_MESSAGES.UNEXPECTED_FILE);
    }

    return AppError.badRequest(MEDIA_MESSAGES.INVALID_MULTIPART);
  }

  return error;
}

function parseUpload(
  uploader: RequestHandler,
  req: Request,
  res: Response,
): Promise<void> {
  return new Promise((resolve, reject) => {
    uploader(req, res, (error?: unknown) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

function createUploadMiddleware(kind: MediaUploadKind): RequestHandler {
  return async (req, res, next) => {
    const directory = await mkdtemp(
      join(tmpdir(), MEDIA_TEMP_DIRECTORY_PREFIX),
    ).catch(() => {
      throw AppError.serviceUnavailable(MEDIA_MESSAGES.TEMP_STORAGE_FAILED);
    });

    let processing = true;
    let disconnected = req.destroyed || res.destroyed;
    let cleanupPromise: Promise<void> | undefined;

    const cleanup = (): Promise<void> => {
      cleanupPromise ??= cleanupUploadDirectory(directory);
      return cleanupPromise;
    };

    const onFinish = () => {
      void cleanup();
    };

    const onClose = () => {
      disconnected = true;

      if (!processing) {
        void cleanup();
      }
    };

    res.once("finish", onFinish);
    res.once("close", onClose);

    try {
      if (disconnected) {
        await cleanup();
        return;
      }

      const uploader =
        kind === "image"
          ? createThumbnailUploader(directory)
          : createVideoUploader(directory);

      await parseUpload(uploader, req, res);
      if (!req.file) {
        throw AppError.badRequest(MEDIA_MESSAGES.FILE_REQUIRED);
      }

      await validateFileContent(req.file, kind);
      processing = false;

      if (disconnected) {
        await cleanup();
        return;
      }

      next();
    } catch (error) {
      processing = false;
      await cleanup();

      if (!disconnected) {
        next(normalizeUploadError(error));
      }
    }
  };
}

export const uploadThumbnail = createUploadMiddleware("image");
export const uploadLectureVideo = createUploadMiddleware("video");
