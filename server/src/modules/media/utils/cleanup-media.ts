import { getLogger } from "#app/lib/request-context";

import type { DeleteMediaInput } from "../media.types.js";
import { deleteMedia } from "../services/index.js";

export async function cleanupMedia(input: DeleteMediaInput): Promise<boolean> {
  try {
    await deleteMedia(input);
    return true;
  } catch (error) {
    getLogger().error(
      {
        err: error,
        event: "media.cleanup.pending",
        publicId: input.publicId,
        resourceType: input.resourceType,
        deliveryType: input.deliveryType,
      },
      "Media cleanup failed and requires reconciliation.",
    );

    return false;
  }
}
