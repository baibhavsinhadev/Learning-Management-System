import type { ClientSession } from "mongoose";
import { randomUUID } from "node:crypto";

import mongoose from "#app/config/mongoose";

import {
  MEDIA_UPLOAD_INTENT_CONFIG,
  MEDIA_UPLOAD_INTENT_STATUSES,
} from "./media.constants.js";

import { MediaUploadIntent } from "./media-upload-intent.model.js";

import type {
  ClaimedMediaUploadIntent,
  CommitMediaUploadIdentity,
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
  identity: CommitMediaUploadIdentity,
): Promise<boolean> {
  if (!session.inTransaction()) {
    throw new Error("Upload intent commit requires an active transaction.");
  }

  const now = new Date();

  const result = await MediaUploadIntent.updateOne(
    {
      _id: intentId,
      publicId: identity.publicId,
      courseId: identity.courseId,
      instructorId: identity.instructorId,
      purpose: identity.purpose,
      lectureId: identity.lectureId ?? null,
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

export async function abandonExpiredMediaUploadIntent(): Promise<boolean> {
  const now = new Date();

  const expirationThreshold = new Date(
    now.getTime() - MEDIA_UPLOAD_INTENT_CONFIG.RECONCILIATION_GRACE_PERIOD_MS,
  );

  const intent = await MediaUploadIntent.findOneAndUpdate(
    {
      status: mongoose.trusted({
        $in: [
          MEDIA_UPLOAD_INTENT_STATUSES.PENDING,
          MEDIA_UPLOAD_INTENT_STATUSES.UPLOADED,
        ],
      }),

      leaseExpiresAt: mongoose.trusted({ $lte: expirationThreshold }),
    },
    {
      $set: {
        status: MEDIA_UPLOAD_INTENT_STATUSES.ABANDONED,
        abandonedAt: now,
        nextReconciliationAt: now,
        expiresAt: null,
      },
    },
    {
      new: true,
      sort: { leaseExpiresAt: 1 },
      runValidators: true,
      writeConcern: { w: "majority" },
    },
  )
    .select("_id")
    .lean()
    .exec();

  return intent !== null;
}

export async function claimMediaUploadReconciliation(): Promise<ClaimedMediaUploadIntent | null> {
  const now = new Date();
  const lockToken = randomUUID();

  return MediaUploadIntent.findOneAndUpdate(
    {
      status: MEDIA_UPLOAD_INTENT_STATUSES.ABANDONED,

      $and: [
        {
          $or: [
            { nextReconciliationAt: null },
            { nextReconciliationAt: mongoose.trusted({ $lte: now }) },
          ],
        },
        {
          $or: [
            { reconciliationLockedUntil: null },
            { reconciliationLockedUntil: mongoose.trusted({ $lte: now }) },
          ],
        },
      ],
    },
    {
      $set: {
        reconciliationLockToken: lockToken,

        reconciliationLockedUntil: new Date(
          now.getTime() +
            MEDIA_UPLOAD_INTENT_CONFIG.RECONCILIATION_LOCK_DURATION_MS,
        ),
      },

      $inc: { reconciliationAttempts: 1 },
    },
    {
      new: true,
      sort: { nextReconciliationAt: 1, abandonedAt: 1 },
      runValidators: true,
      writeConcern: { w: "majority" },
    },
  )
    .lean<ClaimedMediaUploadIntent>()
    .exec();
}

export async function completeMediaUploadReconciliation(
  intent: ClaimedMediaUploadIntent,
): Promise<boolean> {
  const now = new Date();

  const result = await MediaUploadIntent.updateOne(
    {
      _id: intent._id,
      status: MEDIA_UPLOAD_INTENT_STATUSES.ABANDONED,
      reconciliationLockToken: intent.reconciliationLockToken,
    },
    {
      $set: {
        lastReconciledAt: now,
        cleanedAt: now,
        reconciliationAttempts: 0,
        reconciliationLockedUntil: null,
        reconciliationLockToken: null,
        lastReconciliationError: null,

        nextReconciliationAt: new Date(
          now.getTime() +
            MEDIA_UPLOAD_INTENT_CONFIG.RECONCILIATION_RECHECK_INTERVAL_MS,
        ),

        expiresAt: null,
      },
    },
    { runValidators: true, writeConcern: { w: "majority" } },
  ).exec();

  return result.modifiedCount === 1;
}

export async function retryMediaUploadReconciliation(
  intent: ClaimedMediaUploadIntent,
  errorMessage: string,
): Promise<boolean> {
  const now = new Date();
  const exponent = Math.min(Math.max(intent.reconciliationAttempts - 1, 0), 16);

  const retryDelay = Math.min(
    MEDIA_UPLOAD_INTENT_CONFIG.RECONCILIATION_INITIAL_RETRY_MS * 2 ** exponent,
    MEDIA_UPLOAD_INTENT_CONFIG.RECONCILIATION_MAX_RETRY_MS,
  );

  const result = await MediaUploadIntent.updateOne(
    {
      _id: intent._id,
      status: MEDIA_UPLOAD_INTENT_STATUSES.ABANDONED,
      reconciliationLockToken: intent.reconciliationLockToken,
    },
    {
      $set: {
        reconciliationLockedUntil: null,
        reconciliationLockToken: null,
        lastReconciliationError: errorMessage.slice(0, 1000),
        nextReconciliationAt: new Date(now.getTime() + retryDelay),
      },
    },
    { runValidators: true, writeConcern: { w: "majority" } },
  ).exec();

  return result.modifiedCount === 1;
}
