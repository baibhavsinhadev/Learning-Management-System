import type { z } from "zod";
import type { Types } from "mongoose";

import type {
  CourseMedia,
  ICourseLecture,
  PublicLectureDTO,
  InstructorLectureDTO,
  CourseStatus,
} from "#app/modules/courses/course.types";

import type {
  createLectureSchema,
  updateLectureSchema,
  lectureParamsSchema,
  reorderLecturesSchema,
} from "./validation/index.js";

export type { ICourseLecture, PublicLectureDTO, InstructorLectureDTO };

export type CreateLectureBody = z.output<typeof createLectureSchema>;
export type UpdateLectureBody = z.output<typeof updateLectureSchema>;
export type LectureParams = z.output<typeof lectureParamsSchema>;
export type ReorderLecturesBody = z.output<typeof reorderLecturesSchema>;

export interface VerifiedLectureMedia {
  video: CourseMedia;
  durationSeconds: number;
}

export interface CreateLectureInput
  extends CreateLectureBody, VerifiedLectureMedia {}

export interface LectureMutationResult {
  lectures: InstructorLectureDTO[];
  lectureCount: number;
  totalDurationSeconds: number;
}

export interface AppendLectureOptions {
  courseId: string;
  instructorId: string;
  lecture: ICourseLecture;
}

export interface LectureCurriculumSource {
  _id: Types.ObjectId;
  lectures: ICourseLecture[];
}

export interface OwnedLectureOptions {
  courseId: string;
  instructorId: string;
  lectureId: string;
}

export interface UpdateOwnedLectureOptions extends OwnedLectureOptions {
  input: UpdateLectureBody;
}

export interface DeleteLectureResult extends LectureMutationResult {
  deletedLectureId: string;
}

export interface DeletedLectureSource {
  curriculum: LectureCurriculumSource;
  removedLecture: ICourseLecture;
}

export interface InternalDeleteLectureResult {
  result: DeleteLectureResult;
  removedMedia: CourseMedia;
}

export interface UploadLectureInput {
  courseId: string;
  filePath: string;
  metadata: CreateLectureBody;
}

export interface ReplaceLectureVideoInput {
  courseId: string;
  lectureId: string;
  filePath: string;
}

export interface ReplaceOwnedLectureVideoOptions extends OwnedLectureOptions {
  expectedPublicId: string;
  media: VerifiedLectureMedia;
}

export interface ReorderOwnedCourseLecturesOptions {
  courseId: string;
  instructorId: string;
  expectedLectureIds: string[];
  orderedLectureIds: string[];
}

export interface LecturePlaybackSource {
  _id: Types.ObjectId;
  instructor: Types.ObjectId;
  status: CourseStatus;
  lectures: ICourseLecture[];
}

export interface LecturePlaybackDTO {
  lectureId: string;
  playbackUrl: string;
  expiresAt: string;
  durationSeconds: number;
}
