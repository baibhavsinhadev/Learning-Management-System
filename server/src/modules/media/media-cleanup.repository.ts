import type { ClientSession } from "mongoose";
import { randomUUID } from "node:crypto";

import mongoose from "#app/config/mongoose";

import {
  MEDIA_CLEANUP_CONFIG,
  MEDIA_CLEANUP_STATUSES,
} from "./media.constants.js";

import MediaCleanup from "./media-cleanup.model.js";

import type { DeleteMediaInput, IMediaCleanup } from "./media.types.js";

export async function enqueueMediaCleanup(
  input: DeleteMediaInput,
  session?: ClientSession,
): Promise<void> {
  const filter = {
    publicId: input.publicId,
    resourceType: input.resourceType,
    deliveryType: input.deliveryType,
  };

  try {
    await MediaCleanup.updateOne(
      filter,
      {
        $setOnInsert: {
          filter,
          status: MEDIA_CLEANUP_STATUSES.PENDING,
          attempts: 0,
          nextAttemptAt: new Date(),
        },
      },
      { upsert: true, runValidators: true, ...(session ? { session } : {}) },
    ).exec();
  } catch (error) {
    if (
      !session?.inTransaction() &&
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return;
    }

    throw error;
  }
}

export async function claimMediaCleanupJob(): Promise<IMediaCleanup | null> {
  const now = new Date();

  return MediaCleanup.findOneAndUpdate(
    {
      $or: [
        {
          status: MEDIA_CLEANUP_STATUSES.PENDING,
          nextAttemptAt: mongoose.trusted({ $lte: now }),
        },
        {
          status: MEDIA_CLEANUP_STATUSES.PROCESSING,
          lockedUntil: mongoose.trusted({ $lte: now }),
        },
      ],
    },
    {
      $set: {
        status: MEDIA_CLEANUP_STATUSES.PROCESSING,
        lockToken: randomUUID(),
        lockedUntil: new Date(
          now.getTime() + MEDIA_CLEANUP_CONFIG.PROCESSING_TIMEOUT_MS,
        ),
      },

      $inc: { attempts: 1 },
    },
    {
      new: true,
      sort: { nextAttemptAt: 1 },
    },
  )
    .lean<IMediaCleanup>()
    .exec();
}

export async function completeMediaCleanupJob(
  job: IMediaCleanup,
): Promise<void> {
  await MediaCleanup.updateOne(
    {
      _id: job._id,
      lockToken: job.lockToken,
      status: MEDIA_CLEANUP_STATUSES.PROCESSING,
    },
    {
      $set: {
        status: MEDIA_CLEANUP_STATUSES.COMPLETED,
        completedAt: new Date(),
        lockedUntil: null,
        lockToken: null,
        lastError: null,
      },
    },
  ).exec();
}

export async function retryMediaCleanupJob(
  job: IMediaCleanup,
  errorMessage: string,
): Promise<void> {
  const exhausted = job.attempts >= MEDIA_CLEANUP_CONFIG.MAX_ATTEMPTS;

  const delay = Math.min(
    MEDIA_CLEANUP_CONFIG.INITIAL_RETRY_DELAY_MS *
      2 ** Math.max(0, job.attempts - 1),

    MEDIA_CLEANUP_CONFIG.MAX_RETRY_DELAY_MS,
  );

  await MediaCleanup.updateOne(
    {
      _id: job._id,
      lockToken: job.lockToken,
      status: MEDIA_CLEANUP_STATUSES.PROCESSING,
    },
    {
      $set: {
        status: exhausted
          ? MEDIA_CLEANUP_STATUSES.FAILED
          : MEDIA_CLEANUP_STATUSES.PENDING,

        nextAttemptAt: new Date(Date.now() + delay),
        lockedUntil: null,
        lockToken: null,
        lastError: errorMessage.slice(0, 1000),
      },
    },
  ).exec();
}
