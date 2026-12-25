import type { CourseLevel } from "./course.types";

import type {
  InstructorLectureDTO,
  PublicLectureDTO,
} from "./lecture-api.types";

export type CourseStatus = "draft" | "published";
export type CourseCurrency = "USD";

export type CourseSort =
  "newest" | "oldest" | "price_asc" | "price_desc" | "title_asc";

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

export interface CourseCurriculumSummary {
  lectureCount: number;
  totalDurationSeconds: number;
}

export interface CourseCatalogDTO
  extends CourseSummaryDTO, CourseCurriculumSummary {
  instructorName: string;
}

export interface CourseDetailDTO extends CourseCatalogDTO {
  lectures: PublicLectureDTO[];
}

export interface InstructorCourseListDTO
  extends CourseSummaryDTO, CourseCurriculumSummary {}

export interface InstructorCourseDetailDTO extends InstructorCourseListDTO {
  lectures: InstructorLectureDTO[];
}

export interface CourseCategoryDTO {
  category: string;
  count: number;
}

export interface CourseCategoriesDTO {
  categories: CourseCategoryDTO[];
  total: number;
}

export interface CoursePaginationQuery {
  page?: number;
  limit?: number;
}

export interface CourseCatalogQuery extends CoursePaginationQuery {
  search?: string;
  category?: string;
  level?: CourseLevel;
  sort?: CourseSort;
  free?: boolean;
}

export interface InstructorCourseQuery extends CoursePaginationQuery {
  status?: CourseStatus;
}

export interface CreateCourseInput {
  title: string;
  description: string;
  category: string;
  level?: CourseLevel;
  price?: number;
}

export type UpdateCourseInput = Partial<CreateCourseInput>;
