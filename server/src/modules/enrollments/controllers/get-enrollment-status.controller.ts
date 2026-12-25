import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import type { CourseParams } from "#app/modules/courses/course.types";

import { ENROLLMENT_MESSAGES } from "../enrollment.constants.js";

import { getEnrollmentStatus } from "../services/index.js";

const getEnrollmentStatusController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);

  const { courseId } = res.locals.validated.params as CourseParams;

  const result = await getEnrollmentStatus(courseId, auth);

  sendSuccess(res, {
    data: result,
    message: ENROLLMENT_MESSAGES.STATUS_SUCCESS,
  });
};

export default getEnrollmentStatusController;
