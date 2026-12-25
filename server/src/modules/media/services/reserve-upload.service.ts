import { randomUUID } from "node:crypto";

import { isObjectIdOrHexString } from "mongoose";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import {
  MEDIA_FOLDERS,
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
  MEDIA_UPLOAD_PURPOSES,
} from "../media.constants.js";

import { createMediaUploadIntent } from "../media-upload-intent.repository.js";

import type {
  ReserveMediaUploadInput,
  ReservedMediaUpload,
} from "../media.types.js";

async function reserveMediaUpload(
  input: ReserveMediaUploadInput,
): Promise<ReservedMediaUpload> {
  const logger = getLogger();

  const { courseId, instructorId, lectureId, purpose } = input;

  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId)
  ) {
    throw AppError.badRequest("Invalid upload reservation identifiers.");
  }

  if (
    purpose === MEDIA_UPLOAD_PURPOSES.LECTURE_REPLACEMENT &&
    !isObjectIdOrHexString(lectureId)
  ) {
    throw AppError.badRequest(
      "Lecture replacement requires a valid lecture ID.",
    );
  }

  const isThumbnail = purpose === MEDIA_UPLOAD_PURPOSES.COURSE_THUMBNAIL;

  const folder = isThumbnail
    ? MEDIA_FOLDERS.COURSE_THUMBNAILS
    : MEDIA_FOLDERS.LECTURE_VIDEOS;

  const publicId = `${folder}/${courseId}/${randomUUID()}`;

  const resourceType = isThumbnail
    ? MEDIA_RESOURCE_TYPES.IMAGE
    : MEDIA_RESOURCE_TYPES.VIDEO;

  const deliveryType = isThumbnail
    ? MEDIA_DELIVERY_TYPES.PUBLIC
    : MEDIA_DELIVERY_TYPES.AUTHENTICATED;

  const intent = await createMediaUploadIntent({
    ...input,
    publicId,
    resourceType,
    deliveryType,
  });

  logger.info(
    {
      event: "media.upload.reserved",
      intentId: intent._id.toString(),
      publicId,
      courseId,
      purpose,
    },
    "Media upload reserved.",
  );

  return {
    intentId: intent._id.toString(),
    publicId,
    resourceType,
    deliveryType,
  };
}

export default reserveMediaUpload;
