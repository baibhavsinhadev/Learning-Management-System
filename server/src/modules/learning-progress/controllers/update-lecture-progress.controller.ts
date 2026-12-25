import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import type { LectureParams } from "#app/modules/lectures/lecture.types";

import type { UpdateLectureProgressBody } from "../learning-progress.types.js";
import { LEARNING_PROGRESS_MESSAGES } from "../learning-progress.constants.js";

import { updateLectureProgress } from "../services/index.js";

const updateLectureProgressController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);

  const { courseId, lectureId } = res.locals.validated.params as LectureParams;
  const { completed } = res.locals.validated.body as UpdateLectureProgressBody;

  const result = await updateLectureProgress(
    {
      courseId,
      lectureId,
      completed,
    },
    auth,
  );

  sendSuccess(res, {
    message: result.completed
      ? LEARNING_PROGRESS_MESSAGES.LECTURE_COMPLETED
      : LEARNING_PROGRESS_MESSAGES.LECTURE_INCOMPLETE,

    data: result,
  });
};

export default updateLectureProgressController;
