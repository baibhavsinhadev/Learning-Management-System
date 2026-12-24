import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendPaginated } from "#app/utils/api-response";
import { getPaginationMeta } from "#app/utils/pagination";

import type { InstructorCourseQuery } from "#app/modules/courses/course.types";
import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";
import { getInstructorCourses } from "#app/modules/courses/services/index";

const getInstructorCoursesController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const query = res.locals.validated.query as InstructorCourseQuery;

  const { courses, total } = await getInstructorCourses(query, auth);

  const pagination = getPaginationMeta(total, {
    page: query.page,
    limit: query.limit,
    skip: (query.page - 1) * query.limit,
  });

  sendPaginated(res, {
    message: COURSE_MESSAGES.INSTRUCTOR_CATALOG_SUCCESS,
    data: courses,
    pagination,
  });
};

export default getInstructorCoursesController;
