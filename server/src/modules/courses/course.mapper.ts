import type {
  CourseSummarySource,
  CourseSummaryDTO,
  CourseDetailSource,
  CourseDetailDTO,
  CourseInstructorDTO,
  CourseCatalogSource,
  CourseCatalogDTO,
  PublicLectureSource,
  PublicLectureDTO,
  ICourse,
  ICourseLecture,
  InstructorCourseListSource,
  InstructorCourseListDTO,
  InstructorCourseDetailDTO,
  InstructorLectureDTO,
} from "./course.types.js";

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

export function toPublicLectureDTO(
  lecture: PublicLectureSource,
): PublicLectureDTO {
  return {
    _id: lecture._id.toString(),
    title: lecture.title,
    durationSeconds: lecture.durationSeconds,
    freePreview: lecture.freePreview,
  };
}

export function toCourseDetailDTO(
  course: CourseDetailSource,
  instructor: CourseInstructorDTO,
): CourseDetailDTO {
  const lectures = course.lectures.map(toPublicLectureDTO);

  const totalDurationSeconds = lectures.reduce(
    (total, lecture) => total + lecture.durationSeconds,
    0,
  );

  return {
    ...toCourseSummaryDTO(course),

    instructorName: instructor.name,

    lectures,
    lectureCount: lectures.length,
    totalDurationSeconds,
  };
}

export function toCourseCatalogDTO(
  course: CourseCatalogSource,
): CourseCatalogDTO {
  return {
    ...toCourseSummaryDTO(course),

    instructorName: course.instructorName,
    lectureCount: course.lectureCount,
    totalDurationSeconds: course.totalDurationSeconds,
  };
}

export function toInstructorCourseListDTO(
  course: InstructorCourseListSource,
): InstructorCourseListDTO {
  return {
    ...toCourseSummaryDTO(course),

    lectureCount: course.lectureCount,

    totalDurationSeconds: course.totalDurationSeconds,
  };
}

export function toInstructorLectureDTO(
  lecture: ICourseLecture,
): InstructorLectureDTO {
  return {
    ...toPublicLectureDTO(lecture),
    hasVideo: Boolean(lecture.video?.publicId && lecture.video?.url),
  };
}

export function toInstructorCourseDetailDTO(
  course: ICourse,
): InstructorCourseDetailDTO {
  const lectures = course.lectures.map(toInstructorLectureDTO);

  const totalDurationSeconds = lectures.reduce(
    (total, lecture) => total + lecture.durationSeconds,
    0,
  );

  return {
    ...toCourseSummaryDTO(course),

    lectures,
    lectureCount: lectures.length,
    totalDurationSeconds,
  };
}
