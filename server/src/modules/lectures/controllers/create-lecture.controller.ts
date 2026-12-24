import type { RequestHandler } from "express";

import { AppError } from "#app/lib/app-error";
import { getAuthContext } from "#app/middlewares/auth.middleware";
import { sendCreated } from "#app/utils/api-response";

import type { CourseParams } from "#app/modules/courses/course.types";

import { LECTURE_MESSAGES } from "../lecture.constants.js";
import { createInstructorLecture } from "../services/index.js";

import type {
  CreateLectureBody,
  VerifiedLectureMedia,
} from "../lecture.types.js";

const createLectureController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;
  const input = res.locals.validated.body as CreateLectureBody;

  const media = res.locals.verifiedLectureMedia as
    VerifiedLectureMedia | undefined;

  if (!media) {
    throw AppError.badRequest(LECTURE_MESSAGES.MEDIA_NOT_AVAILABLE);
  }

  const result = await createInstructorLecture(courseId, input, media, auth);
  sendCreated(res, result, LECTURE_MESSAGES.CREATION_SUCCESS);
};

export default createLectureController;
