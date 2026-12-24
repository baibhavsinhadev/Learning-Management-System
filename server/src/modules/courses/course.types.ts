import { z } from "zod";

import type { HydratedDocument, Types } from "mongoose";

import type {
  COURSE_CURRENCY,
  COURSE_LEVEL_VALUES,
  COURSE_STATUS_VALUES,
} from "./course.constants.js";

import {
  createCourseSchema,
  updateCourseSchema,
  courseParamsSchema,
  courseQuerySchema,
  coursePaginationSchema,
  instructorCourseQuerySchema,
} from "#app/modules/courses/validation/index";

export type CourseLevel = (typeof COURSE_LEVEL_VALUES)[number];
export type CourseStatus = (typeof COURSE_STATUS_VALUES)[number];
export type CourseCurrency = typeof COURSE_CURRENCY;

export interface CourseMedia {
  publicId: string;
  url: string;
}

export interface ICourseLecture {
  _id: Types.ObjectId;
  title: string;
  video: CourseMedia;
  durationSeconds: number;
  freePreview: boolean;
}

export interface ICourse {
  _id: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  price: number;
  currency: CourseCurrency;
  thumbnail: CourseMedia | null;
  instructor: Types.ObjectId;
  lectures: ICourseLecture[];
  status: CourseStatus;
  publishedAt: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type CourseDocument = HydratedDocument<ICourse>;

export interface CreateCourseInput {
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  price: number;
  instructor: string;
  thumbnail?: CourseMedia | null;
}

export type CourseSummarySource = Pick<
  ICourse,
  | "_id"
  | "title"
  | "description"
  | "category"
  | "level"
  | "price"
  | "currency"
  | "thumbnail"
  | "instructor"
  | "status"
  | "publishedAt"
  | "created_at"
  | "updated_at"
>;

export interface CourseSummaryDTO {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  price: number;
  currency: CourseCurrency;
  thumbnail: string | null;
  instructor: string;
  status: CourseStatus;
  publishedAt: string | null;
  created_at: string;
  updated_at: string;
}

export type CreateCourseBody = z.output<typeof createCourseSchema>;
export type UpdateCourseBody = z.output<typeof updateCourseSchema>;
export type CourseParams = z.output<typeof courseParamsSchema>;
export type CourseQuery = z.output<typeof courseQuerySchema>;

export type PublicLectureSource = Pick<
  ICourseLecture,
  "_id" | "title" | "durationSeconds" | "freePreview"
>;

export interface PublicLectureDTO {
  _id: string;
  title: string;
  durationSeconds: number;
  freePreview: boolean;
}

export interface CourseInstructorDTO {
  _id: string;
  name: string;
}

export interface CourseDetailSource extends CourseSummarySource {
  lectures: PublicLectureSource[];
}

export interface CourseDetailDTO extends CourseSummaryDTO {
  instructorName: string;
  lectures: PublicLectureDTO[];
  lectureCount: number;
  totalDurationSeconds: number;
}

export type CoursePaginationQuery = z.output<typeof coursePaginationSchema>;

export interface CourseCatalogSource extends CourseSummarySource {
  instructorName: string;
  lectureCount: number;
  totalDurationSeconds: number;
}

export interface CourseCatalogDTO extends CourseSummaryDTO {
  instructorName: string;
  lectureCount: number;
  totalDurationSeconds: number;
}

export interface CourseCatalogResult {
  courses: CourseCatalogSource[];
  total: number;
}

export interface CourseCatalogOptions extends Omit<
  CourseQuery,
  "page" | "limit"
> {
  skip: number;
  limit: number;
}

export interface CourseCategoryDTO {
  category: string;
  count: number;
}

export interface CourseCategoriesDTO {
  categories: CourseCategoryDTO[];
  total: number;
}

export type InstructorCourseQuery = z.output<
  typeof instructorCourseQuerySchema
>;

export interface InstructorCourseListOptions {
  instructorId: string;
  skip: number;
  limit: number;
  status?: CourseStatus;
}

export interface InstructorCourseListSource extends CourseSummarySource {
  lectureCount: number;
  totalDurationSeconds: number;
}

export interface InstructorCourseListDTO extends CourseSummaryDTO {
  lectureCount: number;
  totalDurationSeconds: number;
}

export interface InstructorCourseListResult {
  courses: InstructorCourseListSource[];
  total: number;
}

export interface InstructorLectureDTO extends PublicLectureDTO {
  videoUrl: string | null;
}

export interface InstructorCourseDetailDTO extends CourseSummaryDTO {
  lectures: InstructorLectureDTO[];
  lectureCount: number;
  totalDurationSeconds: number;
}

export interface UploadCourseThumbnailInput {
  courseId: string;
  filePath: string;
}

export interface UpdateCourseThumbnailOptions {
  courseId: string;
  instructorId: string;
  expectedPublicId: string | null;
  thumbnail: CourseMedia | null;
}
