import type { RequestHandler } from "express";

import { AppError } from "#app/lib/app-error";

import { getAuthContext } from "#app/middlewares/auth.middleware";
import { acquireUploadFile } from "#app/middlewares/upload.middleware";

import { sendCreated } from "#app/utils/api-response";

import type { CourseParams } from "#app/modules/courses/course.types";

import { MEDIA_MESSAGES } from "#app/modules/media/media.constants";

import type { CreateLectureBody } from "../lecture.types.js";
import { LECTURE_MESSAGES } from "../lecture.constants.js";

import { uploadInstructorLecture } from "../services/index.js";

const createLectureController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;
  const metadata = res.locals.validated.body as CreateLectureBody;

  if (!req.file) {
    throw AppError.badRequest(MEDIA_MESSAGES.FILE_REQUIRED);
  }

  const releaseFile = acquireUploadFile(req);

  try {
    const result = await uploadInstructorLecture(
      { courseId, metadata, filePath: req.file.path },
      auth,
    );

    if (!res.destroyed) {
      sendCreated(res, result, LECTURE_MESSAGES.CREATION_SUCCESS);
    }
  } finally {
    await releaseFile();
  }
};

export default createLectureController;
