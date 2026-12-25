import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import type { CourseParams } from "#app/modules/courses/course.types";

import { getPagination, getPaginationMeta } from "#app/utils/pagination";
import { sendPaginated } from "#app/utils/api-response";

import type { CourseStudentsQuery } from "../instructor.types.js";
import { INSTRUCTOR_MESSAGES } from "../instructor.constants.js";
import { getCourseStudentsService } from "../services/index.js";

const getCourseStudentsController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);

  const { courseId } = res.locals.validated.params as CourseParams;

  const query = res.locals.validated.query as CourseStudentsQuery;
  const pagination = getPagination(query);
  const result = await getCourseStudentsService(courseId, query, auth);

  sendPaginated(res, {
    message: INSTRUCTOR_MESSAGES.COURSE_STUDENTS_SUCCESS,
    data: result.items,
    pagination: getPaginationMeta(result.total, pagination),
  });
};

export default getCourseStudentsController;
