import { getLogger } from "#app/lib/request-context";

import { isCourseMediaReferenced } from "#app/modules/courses/course.repository";

import {
  completeMediaUploadReconciliation,
  retryMediaUploadReconciliation,
} from "../media-upload-intent.repository.js";

import type { ClaimedMediaUploadIntent } from "../media.types.js";

import deleteMedia from "./delete-media.service.js";

async function reconcileMediaUpload(
  intent: ClaimedMediaUploadIntent,
): Promise<void> {
  const logger = getLogger();

  try {
    const referenced = await isCourseMediaReferenced(intent.publicId);
    if (referenced) {
      await retryMediaUploadReconciliation(
        intent,
        "Abandoned upload is still referenced by a course.",
      );

      logger.error(
        {
          event: "media.upload.reconciliation.referenced",
          intentId: intent._id.toString(),
          publicId: intent.publicId,
        },
        "Referenced asset requires manual investigation.",
      );

      return;
    }

    await deleteMedia({
      publicId: intent.publicId,
      resourceType: intent.resourceType,
      deliveryType: intent.deliveryType,
    });

    const completed = await completeMediaUploadReconciliation(intent);
    if (!completed) {
      logger.warn(
        {
          event: "media.upload.reconciliation.lock.lost",
          intentId: intent._id.toString(),
          publicId: intent.publicId,
        },
        "Reconciliation lock is no longer owned.",
      );

      return;
    }

    logger.info(
      {
        event: "media.upload.reconciliation.completed",
        intentId: intent._id.toString(),
        publicId: intent.publicId,
      },
      "Abandoned upload reconciled.",
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown upload reconciliation error.";

    await retryMediaUploadReconciliation(intent, message);

    logger.error(
      {
        err: error,
        event: "media.upload.reconciliation.failed",
        intentId: intent._id.toString(),
        publicId: intent.publicId,
      },
      "Upload reconciliation attempt failed.",
    );
  }
}

export default reconcileMediaUpload;
