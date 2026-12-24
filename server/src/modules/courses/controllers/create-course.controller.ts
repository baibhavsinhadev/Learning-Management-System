import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendCreated } from "#app/utils/api-response";

import { COURSE_MESSAGES } from "#app/modules/courses/course.constants";

import type { CreateCourseBody } from "#app/modules/courses/course.types";

import createInstructorCourse from "#app/modules/courses/services/create-course.service";

const createCourseController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const input = res.locals.validated.body as CreateCourseBody;
  const course = await createInstructorCourse(input, auth);
  sendCreated(res, course, COURSE_MESSAGES.CREATION_SUCCESS);
};

export default createCourseController;
