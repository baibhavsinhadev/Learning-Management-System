import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import type { CourseParams } from "#app/modules/courses/course.types";

import { LEARNING_PROGRESS_MESSAGES } from "../learning-progress.constants.js";

import { getCourseProgress } from "../services/index.js";

const getCourseProgressController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);

  const { courseId } = res.locals.validated.params as CourseParams;

  const result = await getCourseProgress(courseId, auth);

  sendSuccess(res, {
    message: LEARNING_PROGRESS_MESSAGES.PROGRESS_SUCCESS,
    data: result,
  });
};

export default getCourseProgressController;
