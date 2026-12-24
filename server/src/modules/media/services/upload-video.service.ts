import { randomUUID } from "node:crypto";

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

import deleteMedia from "./delete-media.service.js";

async function uploadVideo(input: UploadMediaInput): Promise<UploadedVideo> {
  const cloudinary = getCloudinary();
  const logger = getLogger();

  const { filePath, courseId } = input;

  if (!isObjectIdOrHexString(courseId)) {
    throw AppError.badRequest("Invalid course identifier.");
  }

  const result = await cloudinary.uploader
    .upload(filePath, {
      resource_type: MEDIA_RESOURCE_TYPES.VIDEO,
      type: MEDIA_DELIVERY_TYPES.AUTHENTICATED,
      public_id: `${MEDIA_FOLDERS.LECTURE_VIDEOS}/${courseId}/${randomUUID()}`,
      overwrite: false,
      allowed_formats: ["mp4", "webm", "mov"],
    })
    .catch((error: unknown) => {
      logger.error(
        {
          err: error,
          event: "media.video.upload.failed",
          courseId,
        },
        MEDIA_MESSAGES.UPLOAD_FAILED,
      );

      throw AppError.serviceUnavailable(MEDIA_MESSAGES.UPLOAD_FAILED);
    });

  const duration = lectureDurationSchema.safeParse(Math.ceil(result.duration));
  if (!duration.success) {
    await deleteMedia({
      publicId: result.public_id,
      resourceType: MEDIA_RESOURCE_TYPES.VIDEO,
      deliveryType: MEDIA_DELIVERY_TYPES.AUTHENTICATED,
    });

    throw AppError.badRequest(MEDIA_MESSAGES.INVALID_DURATION);
  }

  logger.info(
    {
      event: "media.video.uploaded",
      courseId,
      publicId: result.public_id,
      durationSeconds: duration.data,
      bytes: result.bytes,
    },
    MEDIA_MESSAGES.VIDEO_UPLOAD_SUCCESS,
  );

  return {
    publicId: result.public_id,
    url: result.secure_url,
    durationSeconds: duration.data,
    bytes: result.bytes,
    format: result.format,
  };
}

export default uploadVideo;
