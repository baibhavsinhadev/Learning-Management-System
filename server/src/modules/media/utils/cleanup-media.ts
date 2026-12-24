import { getLogger } from "#app/lib/request-context";

import type { DeleteMediaInput } from "../media.types.js";
import { scheduleMediaCleanup } from "../services/index.js";

export async function cleanupMedia(input: DeleteMediaInput): Promise<boolean> {
  try {
    await scheduleMediaCleanup(input);
    return true;
  } catch (error) {
    getLogger().error(
      {
        err: error,
        event: "media.cleanup.schedule.failed",
        publicId: input.publicId,
        resourceType: input.resourceType,
        deliveryType: input.deliveryType,
      },
      "Unable to persist media cleanup job.",
    );

    return false;
  }
}
