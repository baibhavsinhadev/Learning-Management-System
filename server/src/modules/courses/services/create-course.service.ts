import { USER_ROLES } from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { createCourse } from "#app/modules/courses/course.repository";
import { toCourseSummaryDTO } from "#app/modules/courses/course.mapper.js";

import type {
  CreateCourseBody,
  CourseSummaryDTO,
} from "#app/modules/courses/course.types.js";

async function createInstructorCourse(
  input: CreateCourseBody,
  auth: AuthenticationContext,
): Promise<CourseSummaryDTO> {
  const logger = getLogger();

  if (auth.user.role !== USER_ROLES.INSTRUCTOR) {
    throw AppError.forbidden("Only instructors can create courses");
  }

  const course = await createCourse({
    title: input.title,
    description: input.description,
    category: input.category,
    level: input.level,
    price: input.price,
    instructor: auth.userId,
  });

  logger.info(
    {
      event: "course.creation.completed",
      courseId: course._id.toString(),
      instructorId: auth.userId,
      status: course.status,
    },
    "Course created successfully",
  );

  return toCourseSummaryDTO(course);
}

export default createInstructorCourse;
