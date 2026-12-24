import { findPublishedCourses } from "#app/modules/courses/course.repository";
import { toCourseCatalogDTO } from "#app/modules/courses/course.mapper";
import type { CoursePaginationQuery } from "#app/modules/courses/course.types";

async function getPublishedCourses(query: CoursePaginationQuery) {
  const { page, limit } = query;
  const skip = (page - 1) * limit;
  const result = await findPublishedCourses({ skip, limit });
  const courses = result.courses.map(toCourseCatalogDTO);

  return {
    courses,
    total: result.total,
  };
}

export default getPublishedCourses;
