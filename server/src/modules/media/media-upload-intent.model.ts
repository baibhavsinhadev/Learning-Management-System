import mongoose from "#app/config/mongoose";

import { USER_MODEL_NAME } from "#app/modules/users/user.constants";
import { COURSE_MODEL_NAME } from "#app/modules/courses/course.constants";

import {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
  MEDIA_UPLOAD_INTENT_MODEL_NAME,
  MEDIA_UPLOAD_INTENT_COLLECTION,
  MEDIA_UPLOAD_INTENT_STATUSES,
  MEDIA_UPLOAD_INTENT_STATUS_VALUES,
  MEDIA_UPLOAD_PURPOSE_VALUES,
} from "./media.constants.js";

import type { IMediaUploadIntent } from "./media.types.js";

const { Schema, model } = mongoose;

const mediaUploadIntentSchema = new Schema<IMediaUploadIntent>(
  {
    publicId: {
      type: String,
      required: true,
      immutable: true,
      trim: true,
      maxlength: 255,
    },

    resourceType: {
      type: String,
      required: true,
      immutable: true,
      enum: Object.values(MEDIA_RESOURCE_TYPES),
    },

    deliveryType: {
      type: String,
      required: true,
      immutable: true,
      enum: Object.values(MEDIA_DELIVERY_TYPES),
    },

    courseId: {
      type: Schema.Types.ObjectId,
      ref: COURSE_MODEL_NAME,
      required: true,
      immutable: true,
    },

    instructorId: {
      type: Schema.Types.ObjectId,
      ref: USER_MODEL_NAME,
      required: true,
      immutable: true,
    },

    lectureId: { type: Schema.Types.ObjectId, default: null, immutable: true },

    purpose: {
      type: String,
      enum: MEDIA_UPLOAD_PURPOSE_VALUES,
      required: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: MEDIA_UPLOAD_INTENT_STATUS_VALUES,
      default: MEDIA_UPLOAD_INTENT_STATUSES.PENDING,
      required: true,
    },

    reconciliationAttempts: { type: Number, default: 0, min: 0 },
    nextReconciliationAt: { type: Date, default: null },
    reconciliationLockedUntil: { type: Date, default: null },
    reconciliationLockToken: { type: String, default: null },
    lastReconciliationError: { type: String, default: null, maxlength: 1000 },
    lastReconciledAt: { type: Date, default: null },
    leaseExpiresAt: { type: Date, required: true },
    uploadedAt: { type: Date, default: null },
    committedAt: { type: Date, default: null },
    abandonedAt: { type: Date, default: null },
    cleanedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
  },
  {
    collection: MEDIA_UPLOAD_INTENT_COLLECTION,
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    strict: "throw",
    versionKey: false,
  },
);

mediaUploadIntentSchema.index(
  { publicId: 1, resourceType: 1, deliveryType: 1 },
  { unique: true, name: "media_upload_intent_asset_unique" },
);

mediaUploadIntentSchema.index(
  { status: 1, leaseExpiresAt: 1 },
  { name: "media_upload_intent_recovery" },
);

mediaUploadIntentSchema.index(
  { courseId: 1, created_at: -1 },
  { name: "media_upload_intent_course" },
);

mediaUploadIntentSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, name: "media_upload_intent_expiration" },
);

mediaUploadIntentSchema.index(
  { status: 1, nextReconciliationAt: 1, reconciliationLockedUntil: 1 },
  { name: "media_upload_intent_reconciliation" },
);

export const MediaUploadIntent = model<IMediaUploadIntent>(
  MEDIA_UPLOAD_INTENT_MODEL_NAME,
  mediaUploadIntentSchema,
);
