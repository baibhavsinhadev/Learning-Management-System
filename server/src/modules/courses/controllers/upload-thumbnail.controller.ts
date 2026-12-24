import type { RequestHandler } from "express";

import { AppError } from "#app/lib/app-error";

import { getAuthContext } from "#app/middlewares/auth.middleware";
import { acquireUploadFile } from "#app/middlewares/upload.middleware";

import { sendSuccess } from "#app/utils/api-response";

import { MEDIA_MESSAGES } from "#app/modules/media/media.constants";

import type { CourseParams } from "../course.types.js";
import { COURSE_MESSAGES } from "../course.constants.js";
import { uploadCourseThumbnail } from "../services/index.js";

const uploadThumbnailController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;

  if (!req.file) {
    throw AppError.badRequest(MEDIA_MESSAGES.FILE_REQUIRED);
  }

  const releaseFile = acquireUploadFile(req);

  try {
    const result = await uploadCourseThumbnail(
      { courseId, filePath: req.file.path },
      auth,
    );

    if (!res.destroyed) {
      sendSuccess(res, {
        message: COURSE_MESSAGES.THUMBNAIL_UPLOAD_SUCCESS,
        data: result,
      });
    }
  } finally {
    await releaseFile();
  }
};

export default uploadThumbnailController;
