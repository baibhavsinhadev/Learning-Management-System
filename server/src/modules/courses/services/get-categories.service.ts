import type { CourseCategoriesDTO } from "#app/modules/courses/course.types";
import { findPublishedCourseCategories } from "#app/modules/courses/course.repository";

async function getPublishedCourseCategories(): Promise<CourseCategoriesDTO> {
  return findPublishedCourseCategories();
}

export default getPublishedCourseCategories;
