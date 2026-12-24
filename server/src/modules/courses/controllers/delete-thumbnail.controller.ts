import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import type { CourseParams } from "../course.types.js";
import { COURSE_MESSAGES } from "../course.constants.js";
import { deleteCourseThumbnail } from "../services/index.js";

const deleteThumbnailController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;
  const result = await deleteCourseThumbnail(courseId, auth);

  sendSuccess(res, {
    message: COURSE_MESSAGES.THUMBNAIL_DELETE_SUCCESS,
    data: result,
  });
};

export default deleteThumbnailController;
