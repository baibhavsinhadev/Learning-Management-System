import { AppError } from "#app/lib/app-error";

import type { CourseDetailDTO } from "#app/modules/courses/course.types";
import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { findPublishedCourseDetailsById } from "#app/modules/courses/course.repository";
import { findPublicInstructorById } from "#app/modules/courses/course.repository";
import { toCourseDetailDTO } from "#app/modules/courses/course.mapper";

async function getPublishedCourseDetails(
  courseId: string,
): Promise<CourseDetailDTO> {
  const course = await findPublishedCourseDetailsById(courseId);
  if (!course) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  const instructor = await findPublicInstructorById(
    course.instructor.toString(),
  );

  if (!instructor) {
    throw AppError.notFound(COURSE_MESSAGES.NOT_FOUND);
  }

  return toCourseDetailDTO(course, {
    _id: instructor._id.toString(),
    name: instructor.name,
  });
}

export default getPublishedCourseDetails;
