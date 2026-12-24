import type { RequestHandler } from "express";

import { sendSuccess } from "#app/utils/api-response";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";

import { getPublishedCourseCategories } from "#app/modules/courses/services/index";

const getCategoriesController: RequestHandler = async (_req, res) => {
  const result = await getPublishedCourseCategories();

  sendSuccess(res, {
    message: COURSE_MESSAGES.CATEGORIES_SUCCESS,
    data: result,
  });
};

export default getCategoriesController;
