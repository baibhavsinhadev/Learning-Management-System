import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import type { LectureParams } from "#app/modules/lectures/lecture.types";

import {
  COURSE_COMPLETION_TRANSITIONS,
  LEARNING_PROGRESS_MESSAGES,
} from "../learning-progress.constants.js";

import type { UpdateLectureProgressBody } from "../learning-progress.types.js";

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

  let message: string = result.completed
    ? LEARNING_PROGRESS_MESSAGES.LECTURE_COMPLETED
    : LEARNING_PROGRESS_MESSAGES.LECTURE_INCOMPLETE;

  if (result.completionTransition === COURSE_COMPLETION_TRANSITIONS.COMPLETED) {
    message = LEARNING_PROGRESS_MESSAGES.COURSE_COMPLETED;
  }

  if (result.completionTransition === COURSE_COMPLETION_TRANSITIONS.REOPENED) {
    message = LEARNING_PROGRESS_MESSAGES.COURSE_REOPENED;
  }

  sendSuccess(res, {
    message,
    data: result,
  });
};

export default updateLectureProgressController;
