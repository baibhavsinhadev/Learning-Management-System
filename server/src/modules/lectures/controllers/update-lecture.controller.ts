import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import { LECTURE_MESSAGES } from "../lecture.constants.js";

import { updateInstructorLecture } from "../services/index.js";

import type { LectureParams, UpdateLectureBody } from "../lecture.types.js";

const updateLectureController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId, lectureId } = res.locals.validated.params as LectureParams;
  const input = res.locals.validated.body as UpdateLectureBody;

  const result = await updateInstructorLecture(
    courseId,
    lectureId,
    input,
    auth,
  );

  sendSuccess(res, {
    message: LECTURE_MESSAGES.UPDATE_SUCCESS,
    data: result,
  });
};

export default updateLectureController;
