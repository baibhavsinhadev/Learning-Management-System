import { instructorCourseService } from "./instructor-course.service.ts";

export interface InstructorDashboardStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
}

export const instructorStatsService = {
  async getStats(signal?: AbortSignal): Promise<InstructorDashboardStats> {
    const [published, drafts] = await Promise.all([
      instructorCourseService.getCourses(
        {
          page: 1,
          limit: 1,
          status: "published",
        },
        signal,
      ),
      instructorCourseService.getCourses(
        {
          page: 1,
          limit: 1,
          status: "draft",
        },
        signal,
      ),
    ]);

    const publishedCourses = published.pagination.totalItems;
    const draftCourses = drafts.pagination.totalItems;

    return {
      totalCourses: publishedCourses + draftCourses,
      publishedCourses,
      draftCourses,
    };
  },
};
