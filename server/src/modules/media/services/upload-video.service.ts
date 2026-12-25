import { isObjectIdOrHexString } from "mongoose";

import { getCloudinary } from "#app/config/cloudinary";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import { lectureDurationSchema } from "#app/modules/lectures/validation/index";

import {
  MEDIA_FOLDERS,
  MEDIA_MESSAGES,
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
} from "../media.constants.js";

import type { UploadMediaInput, UploadedVideo } from "../media.types.js";

async function uploadVideo(input: UploadMediaInput): Promise<UploadedVideo> {
  const cloudinary = getCloudinary();
  const logger = getLogger();

  const { filePath, courseId, publicId } = input;

  if (!isObjectIdOrHexString(courseId)) {
    throw AppError.badRequest("Invalid course identifier.");
  }

  const expectedPrefix = `${MEDIA_FOLDERS.LECTURE_VIDEOS}/${courseId}/`;
  if (!publicId.startsWith(expectedPrefix)) {
    throw AppError.badRequest("Invalid reserved video public ID.");
  }

  const result = await cloudinary.uploader
    .upload(filePath, {
      resource_type: MEDIA_RESOURCE_TYPES.VIDEO,
      type: MEDIA_DELIVERY_TYPES.AUTHENTICATED,
      public_id: publicId,
      overwrite: false,
      allowed_formats: ["mp4", "webm", "mov"],
    })
    .catch((error: unknown) => {
      logger.error(
        {
          err: error,
          event: "media.video.upload.failed",
          courseId,
          publicId,
        },
        MEDIA_MESSAGES.UPLOAD_FAILED,
      );

      throw AppError.serviceUnavailable(MEDIA_MESSAGES.UPLOAD_FAILED);
    });

  if (result.public_id !== publicId) {
    logger.error(
      {
        event: "media.video.identity.mismatch",
        courseId,
        expectedPublicId: publicId,
        actualPublicId: result.public_id,
      },
      "Cloudinary returned an unexpected video public ID.",
    );

    throw AppError.serviceUnavailable(MEDIA_MESSAGES.UPLOAD_FAILED);
  }

  const duration = lectureDurationSchema.safeParse(Math.ceil(result.duration));
  if (!duration.success) {
    logger.warn(
      {
        event: "media.video.duration.invalid",
        courseId,
        publicId,
      },
      MEDIA_MESSAGES.INVALID_DURATION,
    );

    throw AppError.badRequest(MEDIA_MESSAGES.INVALID_DURATION);
  }

  logger.info(
    {
      event: "media.video.uploaded",
      courseId,
      publicId,
      durationSeconds: duration.data,
      bytes: result.bytes,
    },
    MEDIA_MESSAGES.VIDEO_UPLOAD_SUCCESS,
  );

  return {
    publicId,
    url: result.secure_url,
    durationSeconds: duration.data,
    bytes: result.bytes,
    format: result.format,
  };
}

export default uploadVideo;
