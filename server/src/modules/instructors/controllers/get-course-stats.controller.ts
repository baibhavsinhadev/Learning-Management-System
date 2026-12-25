import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import type { CourseParams } from "#app/modules/courses/course.types";

import { sendSuccess } from "#app/utils/api-response";

import { INSTRUCTOR_MESSAGES } from "../instructor.constants.js";

import { getCourseStats } from "../services/index.js";

const getCourseStatsController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;
  const stats = await getCourseStats(courseId, auth);

  sendSuccess(res, {
    message: INSTRUCTOR_MESSAGES.COURSE_STATS_SUCCESS,
    data: stats,
  });
};

export default getCourseStatsController;
