import type {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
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
