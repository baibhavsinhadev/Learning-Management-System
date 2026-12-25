import { isObjectIdOrHexString } from "mongoose";

import { getCloudinary } from "#app/config/cloudinary";
import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import {
  MEDIA_FOLDERS,
  MEDIA_MESSAGES,
  MEDIA_PLAYBACK_CONFIG,
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
} from "../media.constants.js";

import type {
  CreatePlaybackUrlInput,
  MediaPlaybackResult,
} from "../media.types.js";

function createPlaybackUrl(input: CreatePlaybackUrlInput): MediaPlaybackResult {
  const logger = getLogger();
  const cloudinary = getCloudinary();

  const { courseId, publicId, originalUrl } = input;

  try {
    if (!isObjectIdOrHexString(courseId)) {
      throw new Error("Invalid course identifier.");
    }

    const expectedPrefix = `${MEDIA_FOLDERS.LECTURE_VIDEOS}/${courseId}/`;

    if (!publicId.startsWith(expectedPrefix)) {
      throw new Error("Invalid lecture media identity.");
    }

    const url = new URL(originalUrl);
    if (url.protocol !== "https:") {
      throw new Error("Invalid media URL protocol.");
    }

    const format = url.pathname.split(".").at(-1)?.toLowerCase();

    const supportedFormats: readonly string[] =
      MEDIA_PLAYBACK_CONFIG.SUPPORTED_FORMATS;

    if (!format || !supportedFormats.includes(format)) {
      throw new Error("Unsupported lecture video format.");
    }

    const expiresAt =
      Math.floor(Date.now() / 1000) + MEDIA_PLAYBACK_CONFIG.URL_TTL_SECONDS;

    const playbackUrl = cloudinary.utils.private_download_url(
      publicId,
      format,
      {
        resource_type: MEDIA_RESOURCE_TYPES.VIDEO,
        type: MEDIA_DELIVERY_TYPES.AUTHENTICATED,
        expires_at: expiresAt,
        attachment: false,
      },
    );

    if (new URL(playbackUrl).protocol !== "https:") {
      throw new Error("Invalid playback URL protocol.");
    }

    return { playbackUrl, expiresAt: new Date(expiresAt * 1000).toISOString() };
  } catch (error: unknown) {
    logger.error(
      {
        err: error,
        event: "media.playback.generation.failed",
        courseId,
      },
      MEDIA_MESSAGES.PLAYBACK_URL_FAILED,
    );

    throw AppError.serviceUnavailable(MEDIA_MESSAGES.PLAYBACK_URL_FAILED);
  }
}

export default createPlaybackUrl;
