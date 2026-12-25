import type { InstructorCourseListDTO } from "@/types";

export function getCourseDeletionRestriction(
  course: InstructorCourseListDTO,
): string | null {
  if (course.status !== "draft") {
    return "Only draft courses can be deleted";
  }

  if (course.lectureCount > 0) {
    return "Remove all lectures before deleting this course";
  }

  if (course.thumbnail !== null) {
    return "Remove the thumbnail before deleting this course";
  }

  return null;
}

export function canDeleteCourse(course: InstructorCourseListDTO): boolean {
  return getCourseDeletionRestriction(course) === null;
}
