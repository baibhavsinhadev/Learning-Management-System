import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import type { LectureParams } from "../lecture.types.js";

import { LECTURE_MESSAGES } from "../lecture.constants.js";
import { deleteInstructorLecture } from "../services/index.js";

const deleteLectureController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);

  const { courseId, lectureId } = res.locals.validated.params as LectureParams;
  const { result } = await deleteInstructorLecture(courseId, lectureId, auth);

  sendSuccess(res, {
    message: LECTURE_MESSAGES.DELETION_SUCCESS,
    data: result,
  });
};

export default deleteLectureController;
