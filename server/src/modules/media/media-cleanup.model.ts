import mongoose from "#app/config/mongoose";

import {
  MEDIA_CLEANUP_MODEL_NAME,
  MEDIA_CLEANUP_COLLECTION,
  MEDIA_CLEANUP_STATUSES,
  MEDIA_CLEANUP_STATUS_VALUES,
  MEDIA_CLEANUP_CONFIG,
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
} from "./media.constants.js";

import type { IMediaCleanup } from "./media.types.js";

const mediaCleanupSchema = new mongoose.Schema<IMediaCleanup>(
  {
    publicId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },

    resourceType: {
      type: String,
      required: true,
      enum: Object.values(MEDIA_RESOURCE_TYPES),
    },

    deliveryType: {
      type: String,
      required: true,
      enum: Object.values(MEDIA_DELIVERY_TYPES),
    },

    status: {
      type: String,
      enum: MEDIA_CLEANUP_STATUS_VALUES,
      default: MEDIA_CLEANUP_STATUSES.PENDING,
      required: true,
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0,
      required: true,
    },

    nextAttemptAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    lockedUntil: {
      type: Date,
      default: null,
    },

    lockToken: {
      type: String,
      default: null,
    },

    lastError: {
      type: String,
      default: null,
      maxlength: 1000,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: MEDIA_CLEANUP_COLLECTION,
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
    strict: "throw",
  },
);

mediaCleanupSchema.index(
  { publicId: 1, resourceType: 1, deliveryType: 1 },
  { unique: true },
);

mediaCleanupSchema.index({ status: 1, nextAttemptAt: 1 });
mediaCleanupSchema.index({ status: 1, lockedUntil: 1 });

mediaCleanupSchema.index(
  { completedAt: 1 },
  { expireAfterSeconds: MEDIA_CLEANUP_CONFIG.COMPLETED_RETENTION_SECONDS },
);

const MediaCleanup = mongoose.model<IMediaCleanup>(
  MEDIA_CLEANUP_MODEL_NAME,
  mediaCleanupSchema,
);

export default MediaCleanup;
