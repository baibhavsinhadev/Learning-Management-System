import type { RequestHandler } from "express";

import { sendPaginated } from "#app/utils/api-response";
import { getPagination, getPaginationMeta } from "#app/utils/pagination";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";

import type { CourseQuery } from "#app/modules/courses/course.types";

import { getPublishedCourses } from "#app/modules/courses/services/index";

const getCoursesController: RequestHandler = async (_req, res) => {
  const query = res.locals.validated.query as CourseQuery;
  const options = getPagination(query);

  const { courses, total } = await getPublishedCourses(query);
  const pagination = getPaginationMeta(total, options);

  sendPaginated(res, {
    message: COURSE_MESSAGES.CATALOG_SUCCESS,
    data: courses,
    pagination,
  });
};

export default getCoursesController;
