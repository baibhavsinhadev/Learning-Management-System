import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { calculateCourseProgress } from "#app/modules/learning-progress/utils/calculate-course-progress";

import { getPagination } from "#app/utils/pagination";

import { getCourseStudents } from "../instructor.repository.js";

import type {
  CourseStudentDTO,
  CourseStudentsQuery,
} from "../instructor.types.js";

import { getOwnedAnalyticsCourse } from "../utils/course-analytics-access.js";

async function getCourseStudentsService(
  courseId: string,
  query: CourseStudentsQuery,
  auth: AuthenticationContext,
): Promise<{
  items: CourseStudentDTO[];
  total: number;
}> {
  const course = await getOwnedAnalyticsCourse(courseId, auth);
  const lectureIds = course.lectures.map((lecture) => lecture._id);
  const normalizedLectureIds = lectureIds.map((id) => id.toString());
  const pagination = getPagination(query);

  const result = await getCourseStudents({
    courseId: course._id.toString(),
    lectureIds,
    status: query.status,
    skip: pagination.skip,
    limit: pagination.limit,
  });

  const items = result.items.map((student): CourseStudentDTO => {
    const progress = calculateCourseProgress({
      lectureIds: normalizedLectureIds,

      completedLectureIds: student.completedLectureIds.map((id) =>
        id.toString(),
      ),
    });

    return {
      enrollmentId: student._id.toString(),
      studentId: student.studentId.toString(),
      studentName: student.studentName,
      status: student.status,
      enrolledAt: student.enrolledAt.toISOString(),
      revokedAt: student.revokedAt?.toISOString() ?? null,

      progress: {
        status: progress.status,
        totalLectures: progress.totalLectures,
        completedLecturesCount: progress.completedLecturesCount,
        progressPercentage: progress.progressPercentage,
        isCompleted: progress.isCompleted,
      },
    };
  });

  return {
    items,
    total: result.total,
  };
}

export default getCourseStudentsService;
