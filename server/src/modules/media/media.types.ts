import type { Types } from "mongoose";

import type {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
  MEDIA_CLEANUP_STATUS_VALUES,
} from "./media.constants.js";

import type { CourseMedia } from "#app/modules/courses/course.types";

export type MediaResourceType =
  (typeof MEDIA_RESOURCE_TYPES)[keyof typeof MEDIA_RESOURCE_TYPES];

export type MediaDeliveryType =
  (typeof MEDIA_DELIVERY_TYPES)[keyof typeof MEDIA_DELIVERY_TYPES];

export interface UploadMediaInput {
  filePath: string;
  courseId: string;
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
