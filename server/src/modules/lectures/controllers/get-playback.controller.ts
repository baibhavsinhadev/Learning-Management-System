import type { RequestHandler } from "express";

import { sendSuccess } from "#app/utils/api-response";

import type { LectureParams } from "../lecture.types.js";
import { LECTURE_MESSAGES } from "../lecture.constants.js";

import { getLecturePlayback } from "../services/index.js";

const getPlaybackController: RequestHandler = async (req, res) => {
  const { courseId, lectureId } = res.locals.validated.params as LectureParams;
  const result = await getLecturePlayback(courseId, lectureId, req.auth);

  sendSuccess(res, {
    message: LECTURE_MESSAGES.PLAYBACK_SUCCESS,
    data: result,
  });
};

export default getPlaybackController;
