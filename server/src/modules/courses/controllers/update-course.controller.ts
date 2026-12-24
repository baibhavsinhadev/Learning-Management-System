import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";

import type {
  CourseParams,
  UpdateCourseBody,
} from "#app/modules/courses/course.types";

import { updateInstructorCourse } from "#app/modules/courses/services/index";

const updateCourseController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const input = res.locals.validated.body as UpdateCourseBody;
  const { courseId } = res.locals.validated.params as CourseParams;

  const course = await updateInstructorCourse(courseId, input, auth);

  sendSuccess(res, {
    message: COURSE_MESSAGES.UPDATE_SUCCESS,
    data: course,
  });
};

export default updateCourseController;
