import { isObjectIdOrHexString } from "mongoose";

import { getCloudinary } from "#app/config/cloudinary";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import {
  MEDIA_FOLDERS,
  MEDIA_LIMITS,
  MEDIA_MESSAGES,
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
} from "../media.constants.js";

import type { UploadMediaInput, UploadedImage } from "../media.types.js";

async function uploadImage(input: UploadMediaInput): Promise<UploadedImage> {
  const cloudinary = getCloudinary();
  const logger = getLogger();

  const { filePath, courseId, publicId } = input;

  if (!isObjectIdOrHexString(courseId)) {
    throw AppError.badRequest("Invalid course identifier.");
  }

  const expectedPrefix = `${MEDIA_FOLDERS.COURSE_THUMBNAILS}/${courseId}/`;
  if (!publicId.startsWith(expectedPrefix)) {
    throw AppError.badRequest("Invalid reserved image public ID.");
  }

  try {
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: MEDIA_RESOURCE_TYPES.IMAGE,
      type: MEDIA_DELIVERY_TYPES.PUBLIC,
      public_id: publicId,
      overwrite: false,
      allowed_formats: ["jpg", "jpeg", "png", "webp"],

      transformation: [
        {
          width: MEDIA_LIMITS.IMAGE_MAX_WIDTH,
          height: MEDIA_LIMITS.IMAGE_MAX_HEIGHT,
          crop: "limit",
        },
      ],

      format: "webp",
    });

    if (result.public_id !== publicId) {
      throw new Error("Cloudinary returned an unexpected image public ID.");
    }

    logger.info(
      {
        event: "media.image.uploaded",
        courseId,
        publicId,
        bytes: result.bytes,
      },
      MEDIA_MESSAGES.IMAGE_UPLOAD_SUCCESS,
    );

    return {
      publicId,
      url: result.secure_url,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
      format: result.format,
    };
  } catch (error) {
    logger.error(
      {
        err: error,
        event: "media.image.upload.failed",
        courseId,
        publicId,
      },
      MEDIA_MESSAGES.UPLOAD_FAILED,
    );

    throw AppError.serviceUnavailable(MEDIA_MESSAGES.UPLOAD_FAILED);
  }
}

export default uploadImage;
