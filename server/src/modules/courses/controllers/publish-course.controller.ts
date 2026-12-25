import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import { COURSE_MESSAGES } from "../course.constants.js";

import type { CourseParams } from "../course.types.js";

import { publishInstructorCourse } from "../services/index.js";

const publishCourseController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;
  const course = await publishInstructorCourse(courseId, auth);

  sendSuccess(res, {
    message: COURSE_MESSAGES.PUBLISH_SUCCESS,
    data: course,
  });
};

export default publishCourseController;
