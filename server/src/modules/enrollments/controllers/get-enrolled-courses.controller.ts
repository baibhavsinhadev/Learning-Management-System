import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendPaginated } from "#app/utils/api-response";

import { getPagination, getPaginationMeta } from "#app/utils/pagination";

import { ENROLLMENT_MESSAGES } from "../enrollment.constants.js";

import type { EnrollmentQuery } from "../enrollment.types.js";

import { getEnrolledCourses } from "../services/index.js";

const getEnrolledCoursesController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const query = res.locals.validated.query as EnrollmentQuery;
  const options = getPagination(query);

  const { items, total } = await getEnrolledCourses(query, auth);

  const pagination = getPaginationMeta(total, options);

  sendPaginated(res, {
    message: ENROLLMENT_MESSAGES.ENROLLED_COURSES_SUCCESS,
    data: items,
    pagination,
  });
};

export default getEnrolledCoursesController;
