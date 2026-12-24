import type { CourseSummaryDTO, CourseSummarySource } from "./course.types.js";

export function toCourseSummaryDTO(
  course: CourseSummarySource,
): CourseSummaryDTO {
  return {
    _id: course._id.toString(),
    title: course.title,
    description: course.description,
    category: course.category,
    level: course.level,
    price: course.price,
    currency: course.currency,
    thumbnail: course.thumbnail?.url ?? null,
    instructor: course.instructor.toString(),
    status: course.status,
    publishedAt: course.publishedAt?.toISOString() ?? null,
    created_at: course.created_at.toISOString(),
    updated_at: course.updated_at.toISOString(),
  };
}
