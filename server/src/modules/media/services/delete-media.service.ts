import { getCloudinary } from "#app/config/cloudinary";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import { MEDIA_MESSAGES } from "../media.constants.js";

import type { DeleteMediaInput } from "../media.types.js";

async function deleteMedia(input: DeleteMediaInput): Promise<void> {
  const cloudinary = getCloudinary();
  const logger = getLogger();

  const { publicId, resourceType, deliveryType } = input;

  try {
    const response = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      type: deliveryType,
      invalidate: true,
    });

    if (response.result !== "ok" && response.result !== "not found") {
      throw new Error("Unexpected media deletion result.");
    }

    logger.info(
      {
        event: "media.deletion.completed",
        publicId,
        resourceType,
      },
      "Media deletion completed.",
    );
  } catch (error) {
    logger.error(
      {
        err: error,
        event: "media.deletion.failed",
        publicId,
        resourceType,
      },
      MEDIA_MESSAGES.DELETE_FAILED,
    );

    throw AppError.serviceUnavailable(MEDIA_MESSAGES.DELETE_FAILED);
  }
}

export default deleteMedia;
