import type { CourseQuery } from "#app/modules/courses/course.types";
import { findPublishedCourses } from "#app/modules/courses/course.repository";
import { toCourseCatalogDTO } from "#app/modules/courses/course.mapper";

async function getPublishedCourses(query: CourseQuery) {
  const { page, limit, search, category, level, free, sort } = query;

  const result = await findPublishedCourses({
    skip: (page - 1) * limit,
    limit,
    search,
    category,
    level,
    free,
    sort,
  });

  return {
    courses: result.courses.map(toCourseCatalogDTO),
    total: result.total,
  };
}

export default getPublishedCourses;
