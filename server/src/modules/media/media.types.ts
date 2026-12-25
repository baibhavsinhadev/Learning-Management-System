import type { Types } from "mongoose";

import type {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
  MEDIA_CLEANUP_STATUS_VALUES,
  MEDIA_UPLOAD_INTENT_STATUSES,
  MEDIA_UPLOAD_PURPOSES,
} from "./media.constants.js";

import type { CourseMedia } from "#app/modules/courses/course.types";

export type MediaResourceType =
  (typeof MEDIA_RESOURCE_TYPES)[keyof typeof MEDIA_RESOURCE_TYPES];

export type MediaDeliveryType =
  (typeof MEDIA_DELIVERY_TYPES)[keyof typeof MEDIA_DELIVERY_TYPES];

export interface UploadMediaInput {
  filePath: string;
  courseId: string;
  publicId: string;
}

export interface UploadedImage extends CourseMedia {
  width: number;
  height: number;
  bytes: number;
  format: string;
}

export interface UploadedVideo extends CourseMedia {
  durationSeconds: number;
  bytes: number;
  format: string;
}

export interface DeleteMediaInput {
  publicId: string;
  resourceType: MediaResourceType;
  deliveryType: MediaDeliveryType;
}

export type MediaUploadKind = "image" | "video";

export interface MediaUploadOptions {
  fieldName: string;
  kind: MediaUploadKind;
  maxFileSize: number;
  allowedMimeTypes: readonly string[];
}

export type MediaCleanupStatus = (typeof MEDIA_CLEANUP_STATUS_VALUES)[number];

export interface IMediaCleanup extends DeleteMediaInput {
  _id: Types.ObjectId;
  status: MediaCleanupStatus;
  attempts: number;
  nextAttemptAt: Date;
  lockedUntil: Date | null;
  lockToken: string | null;
  lastError: string | null;
  completedAt: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type MediaUploadIntentStatus =
  (typeof MEDIA_UPLOAD_INTENT_STATUSES)[keyof typeof MEDIA_UPLOAD_INTENT_STATUSES];

export type MediaUploadPurpose =
  (typeof MEDIA_UPLOAD_PURPOSES)[keyof typeof MEDIA_UPLOAD_PURPOSES];

export interface ReserveMediaUploadInput {
  courseId: string;
  instructorId: string;
  purpose: MediaUploadPurpose;
  lectureId?: string;
}

export interface CreateMediaUploadIntentInput extends DeleteMediaInput {
  courseId: string;
  instructorId: string;
  purpose: MediaUploadPurpose;
  lectureId?: string;
}

export interface IMediaUploadIntent extends DeleteMediaInput {
  _id: Types.ObjectId;
  courseId: Types.ObjectId;
  instructorId: Types.ObjectId;
  lectureId: Types.ObjectId | null;
  purpose: MediaUploadPurpose;
  status: MediaUploadIntentStatus;
  reconciliationAttempts: number;
  nextReconciliationAt: Date | null;
  reconciliationLockedUntil: Date | null;
  reconciliationLockToken: string | null;
  lastReconciliationError: string | null;
  lastReconciledAt: Date | null;
  leaseExpiresAt: Date;
  uploadedAt: Date | null;
  committedAt: Date | null;
  abandonedAt: Date | null;
  cleanedAt: Date | null;
  expiresAt: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface ReservedMediaUpload extends DeleteMediaInput {
  intentId: string;
}

export interface CommitMediaUploadIdentity {
  publicId: string;
  courseId: string;
  instructorId: string;
  purpose: MediaUploadPurpose;
  lectureId?: string;
}

export interface ClaimedMediaUploadIntent extends IMediaUploadIntent {
  reconciliationLockToken: string;
}

export interface CreatePlaybackUrlInput {
  courseId: string;
  publicId: string;
  originalUrl: string;
}

export interface MediaPlaybackResult {
  playbackUrl: string;
  expiresAt: string;
}
