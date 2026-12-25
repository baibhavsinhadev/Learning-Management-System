import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import type { CourseParams } from "#app/modules/courses/course.types";

import type { ReorderLecturesBody } from "../lecture.types.js";
import { LECTURE_MESSAGES } from "../lecture.constants.js";

import { reorderInstructorLectures } from "../services/index.js";

const reorderLecturesController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;

  const input = res.locals.validated.body as ReorderLecturesBody;
  const result = await reorderInstructorLectures(courseId, input, auth);

  sendSuccess(res, {
    message: LECTURE_MESSAGES.REORDER_SUCCESS,
    data: result,
  });
};

export default reorderLecturesController;
