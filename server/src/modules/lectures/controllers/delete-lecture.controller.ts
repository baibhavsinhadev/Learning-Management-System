import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendSuccess } from "#app/utils/api-response";

import {
  MEDIA_RESOURCE_TYPES,
  MEDIA_DELIVERY_TYPES,
} from "#app/modules/media/media.constants";

import { cleanupMedia } from "#app/modules/media/utils/cleanup-media";

import type { LectureParams } from "../lecture.types.js";
import { LECTURE_MESSAGES } from "../lecture.constants.js";

import { deleteInstructorLecture } from "../services/index.js";

const deleteLectureController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);

  const { courseId, lectureId } = res.locals.validated.params as LectureParams;
  const { result, removedMedia } = await deleteInstructorLecture(
    courseId,
    lectureId,
    auth,
  );

  await cleanupMedia({
    publicId: removedMedia.publicId,
    resourceType: MEDIA_RESOURCE_TYPES.VIDEO,
    deliveryType: MEDIA_DELIVERY_TYPES.AUTHENTICATED,
  });

  sendSuccess(res, {
    message: LECTURE_MESSAGES.DELETION_SUCCESS,
    data: result,
  });
};

export default deleteLectureController;
