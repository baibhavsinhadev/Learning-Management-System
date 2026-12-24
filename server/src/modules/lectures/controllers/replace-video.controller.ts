import type { RequestHandler } from "express";

import { AppError } from "#app/lib/app-error";

import { getAuthContext } from "#app/middlewares/auth.middleware";
import { acquireUploadFile } from "#app/middlewares/upload.middleware";

import { sendSuccess } from "#app/utils/api-response";

import { MEDIA_MESSAGES } from "#app/modules/media/media.constants";

import type { LectureParams } from "../lecture.types.js";
import { LECTURE_MESSAGES } from "../lecture.constants.js";

import { replaceInstructorLectureVideo } from "../services/index.js";

const replaceVideoController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId, lectureId } = res.locals.validated.params as LectureParams;

  if (!req.file) {
    throw AppError.badRequest(MEDIA_MESSAGES.FILE_REQUIRED);
  }

  if (Object.keys(req.body ?? {}).length > 0) {
    throw AppError.badRequest(LECTURE_MESSAGES.UNEXPECTED_VIDEO_FIELDS);
  }

  const releaseFile = acquireUploadFile(req);

  try {
    const result = await replaceInstructorLectureVideo(
      { courseId, lectureId, filePath: req.file.path },
      auth,
    );

    if (!res.destroyed) {
      sendSuccess(res, {
        message: LECTURE_MESSAGES.VIDEO_REPLACEMENT_SUCCESS,
        data: result,
      });
    }
  } finally {
    await releaseFile();
  }
};

export default replaceVideoController;
