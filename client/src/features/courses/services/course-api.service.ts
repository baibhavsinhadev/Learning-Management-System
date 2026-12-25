import { apiRequest, apiPaginatedRequest } from "@/lib/api-client";

import { COURSE_ENDPOINTS } from "@/lib/api-endpoints";
import { buildQueryString } from "@/lib/query-string";

import type {
  CourseCatalogDTO,
  CourseCatalogQuery,
  CourseCategoriesDTO,
  CourseDetailDTO,
  PaginatedResult,
} from "@/types";

export const courseApiService = {
  getCourses(
    query: CourseCatalogQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResult<CourseCatalogDTO>> {
    const queryString = buildQueryString({
      ...query,
    });

    return apiPaginatedRequest<CourseCatalogDTO>(
      `${COURSE_ENDPOINTS.ROOT}${queryString}`,
      { signal },
      "public",
    );
  },

  getCourseById(
    courseId: string,
    signal?: AbortSignal,
  ): Promise<CourseDetailDTO> {
    return apiRequest<CourseDetailDTO>(
      COURSE_ENDPOINTS.DETAIL(courseId),
      { signal },
      "public",
    );
  },

  getCategories(signal?: AbortSignal): Promise<CourseCategoriesDTO> {
    return apiRequest<CourseCategoriesDTO>(
      COURSE_ENDPOINTS.CATEGORIES,
      { signal },
      "public",
    );
  },

  async getFeaturedCourses(
    limit = 3,
    signal?: AbortSignal,
  ): Promise<CourseCatalogDTO[]> {
    const result = await this.getCourses(
      {
        page: 1,
        limit,
        sort: "newest",
      },
      signal,
    );

    return result.items;
  },
};
