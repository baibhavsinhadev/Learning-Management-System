import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess, sendCreated } from "#app/utils/api-response";

import type { CourseParams } from "#app/modules/courses/course.types";

import { ENROLLMENT_MESSAGES } from "../enrollment.constants.js";
import { enrollFreeCourse } from "../services/index.js";

const enrollCourseController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);

  const { courseId } = res.locals.validated.params as CourseParams;

  const result = await enrollFreeCourse(courseId, auth);
  if (result.created) {
    sendCreated(res, result.enrollment, ENROLLMENT_MESSAGES.ENROLLMENT_SUCCESS);
    return;
  }

  sendSuccess(res, {
    data: result.enrollment,
    message: ENROLLMENT_MESSAGES.ALREADY_ENROLLED,
  });
};

export default enrollCourseController;
