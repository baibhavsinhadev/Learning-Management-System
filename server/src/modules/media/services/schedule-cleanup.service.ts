import { getLogger } from "#app/lib/request-context";

import type { DeleteMediaInput } from "../media.types.js";
import { enqueueMediaCleanup } from "../media-cleanup.repository.js";

async function scheduleMediaCleanup(input: DeleteMediaInput): Promise<void> {
  await enqueueMediaCleanup(input);

  getLogger().info(
    {
      event: "media.cleanup.scheduled",
      publicId: input.publicId,
      resourceType: input.resourceType,
      deliveryType: input.deliveryType,
    },
    "Media cleanup scheduled.",
  );
}

export default scheduleMediaCleanup;
