import type { ClientSession } from "mongoose";

import mongoose from "#app/config/mongoose";

import {
  MEDIA_UPLOAD_INTENT_CONFIG,
  MEDIA_UPLOAD_INTENT_STATUSES,
} from "./media.constants.js";

import { MediaUploadIntent } from "./media-upload-intent.model.js";

import type {
  CreateMediaUploadIntentInput,
  IMediaUploadIntent,
} from "./media.types.js";

export async function createMediaUploadIntent(
  input: CreateMediaUploadIntentInput,
): Promise<IMediaUploadIntent> {
  const intent = new MediaUploadIntent({
    ...input,
    lectureId: input.lectureId ?? null,
    status: MEDIA_UPLOAD_INTENT_STATUSES.PENDING,

    leaseExpiresAt: new Date(
      Date.now() + MEDIA_UPLOAD_INTENT_CONFIG.LEASE_DURATION_MS,
    ),
  });

  await intent.save({ w: "majority" });
  return intent.toObject();
}

export async function markMediaUploadUploaded(
  intentId: string,
): Promise<boolean> {
  const now = new Date();

  const result = await MediaUploadIntent.updateOne(
    {
      _id: intentId,
      status: MEDIA_UPLOAD_INTENT_STATUSES.PENDING,
      leaseExpiresAt: mongoose.trusted({ $gt: now }),
    },
    {
      $set: {
        status: MEDIA_UPLOAD_INTENT_STATUSES.UPLOADED,
        uploadedAt: now,
        leaseExpiresAt: new Date(
          now.getTime() + MEDIA_UPLOAD_INTENT_CONFIG.LEASE_DURATION_MS,
        ),
      },
    },
    { runValidators: true, writeConcern: { w: "majority" } },
  ).exec();

  return result.modifiedCount === 1;
}

export async function commitMediaUploadIntent(
  intentId: string,
  session: ClientSession,
): Promise<boolean> {
  if (!session.inTransaction()) {
    throw new Error("Upload intent commit requires an active transaction.");
  }

  const now = new Date();

  const result = await MediaUploadIntent.updateOne(
    {
      _id: intentId,
      status: MEDIA_UPLOAD_INTENT_STATUSES.UPLOADED,
      leaseExpiresAt: mongoose.trusted({ $gt: now }),
    },
    {
      $set: {
        status: MEDIA_UPLOAD_INTENT_STATUSES.COMMITTED,
        committedAt: now,
        expiresAt: new Date(
          now.getTime() +
            MEDIA_UPLOAD_INTENT_CONFIG.TERMINAL_RETENTION_SECONDS * 1000,
        ),
      },
    },
    { session, runValidators: true },
  ).exec();

  return result.modifiedCount === 1;
}

export async function abandonMediaUploadIntent(
  intentId: string,
  session: ClientSession,
): Promise<boolean> {
  if (!session.inTransaction()) {
    throw new Error("Upload abandonment requires an active transaction.");
  }

  const result = await MediaUploadIntent.updateOne(
    {
      _id: intentId,
      status: mongoose.trusted({
        $in: [
          MEDIA_UPLOAD_INTENT_STATUSES.PENDING,
          MEDIA_UPLOAD_INTENT_STATUSES.UPLOADED,
        ],
      }),
    },
    {
      $set: {
        status: MEDIA_UPLOAD_INTENT_STATUSES.ABANDONED,
        abandonedAt: new Date(),
      },
    },
    { session, runValidators: true },
  ).exec();

  return result.modifiedCount === 1;
}
