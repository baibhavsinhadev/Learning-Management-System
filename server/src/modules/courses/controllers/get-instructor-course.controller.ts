import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import type { CourseParams } from "#app/modules/courses/course.types";
import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { getInstructorCourse } from "#app/modules/courses/services/index";

const getInstructorCourseController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;
  const course = await getInstructorCourse(courseId, auth);

  sendSuccess(res, {
    message: COURSE_MESSAGES.INSTRUCTOR_DETAIL_SUCCESS,
    data: course,
  });
};

export default getInstructorCourseController;
