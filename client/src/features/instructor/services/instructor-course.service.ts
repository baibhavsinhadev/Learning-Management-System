import { apiRequest, apiPaginatedRequest } from "@/lib/api-client";

import { COURSE_ENDPOINTS } from "@/lib/api-endpoints";
import { buildQueryString } from "@/lib/query-string";

import type {
  CourseSummaryDTO,
  CreateCourseInput,
  InstructorCourseDetailDTO,
  InstructorCourseListDTO,
  InstructorCourseQuery,
  PaginatedResult,
  UpdateCourseInput,
} from "@/types";

export const instructorCourseService = {
  getCourses(
    query: InstructorCourseQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResult<InstructorCourseListDTO>> {
    const queryString = buildQueryString({
      ...query,
    });

    return apiPaginatedRequest<InstructorCourseListDTO>(
      `${COURSE_ENDPOINTS.INSTRUCTOR}${queryString}`,
      { signal },
      "required",
    );
  },

  getCourseById(
    courseId: string,
    signal?: AbortSignal,
  ): Promise<InstructorCourseDetailDTO> {
    return apiRequest<InstructorCourseDetailDTO>(
      COURSE_ENDPOINTS.INSTRUCTOR_DETAIL(courseId),
      { signal },
      "required",
    );
  },

  createCourse(input: CreateCourseInput): Promise<CourseSummaryDTO> {
    return apiRequest<CourseSummaryDTO>(
      COURSE_ENDPOINTS.ROOT,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
      "required",
    );
  },

  updateCourse(
    courseId: string,
    input: UpdateCourseInput,
  ): Promise<CourseSummaryDTO> {
    return apiRequest<CourseSummaryDTO>(
      COURSE_ENDPOINTS.DETAIL(courseId),
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
      "required",
    );
  },

  deleteCourse(courseId: string): Promise<void> {
    return apiRequest<void>(
      COURSE_ENDPOINTS.DETAIL(courseId),
      {
        method: "DELETE",
      },
      "required",
    );
  },

  uploadThumbnail(
    courseId: string,
    file: File,
    signal?: AbortSignal,
  ): Promise<CourseSummaryDTO> {
    const formData = new FormData();
    formData.append("thumbnail", file);

    return apiRequest<CourseSummaryDTO>(
      COURSE_ENDPOINTS.THUMBNAIL(courseId),
      {
        method: "PUT",
        body: formData,
        signal,
      },
      "required",
    );
  },

  deleteThumbnail(courseId: string): Promise<CourseSummaryDTO> {
    return apiRequest<CourseSummaryDTO>(
      COURSE_ENDPOINTS.THUMBNAIL(courseId),
      { method: "DELETE" },
      "required",
    );
  },

  publishCourse(courseId: string): Promise<CourseSummaryDTO> {
    return apiRequest<CourseSummaryDTO>(
      COURSE_ENDPOINTS.PUBLISH(courseId),
      { method: "PATCH" },
      "required",
    );
  },
};
