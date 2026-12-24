import type { RequestHandler } from "express";

import { sendSuccess } from "#app/utils/api-response";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";

import type { CourseParams } from "#app/modules/courses/course.types";

import { getPublishedCourseDetails } from "#app/modules/courses/services/index";

const getCourseController: RequestHandler = async (_req, res) => {
  const { courseId } = res.locals.validated.params as CourseParams;
  const course = await getPublishedCourseDetails(courseId);

  sendSuccess(res, {
    message: COURSE_MESSAGES.DETAIL_SUCCESS,
    data: course,
  });
};

export default getCourseController;
