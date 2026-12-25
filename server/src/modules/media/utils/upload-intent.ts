import type { ClientSession } from "mongoose";

import { AppError } from "#app/lib/app-error";

import {
  markMediaUploadUploaded,
  commitMediaUploadIntent,
} from "../media-upload-intent.repository.js";

import type { CommitMediaUploadIdentity } from "../media.types.js";

export async function confirmReservedUpload(intentId: string): Promise<void> {
  const confirmed = await markMediaUploadUploaded(intentId);
  if (!confirmed) {
    throw AppError.conflict(
      "The upload reservation has expired or is no longer available.",
    );
  }
}

export async function commitReservedUpload(
  intentId: string,
  session: ClientSession,
  identity: CommitMediaUploadIdentity,
): Promise<void> {
  const committed = await commitMediaUploadIntent(intentId, session, identity);

  if (!committed) {
    throw AppError.conflict("The uploaded media can no longer be attached.");
  }
}
