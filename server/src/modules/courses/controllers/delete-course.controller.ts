import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { sendNoContent } from "#app/utils/api-response";

import type { CourseParams } from "#app/modules/courses/course.types";

import { deleteInstructorCourse } from "#app/modules/courses/services/index";

const deleteCourseController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);
  const { courseId } = res.locals.validated.params as CourseParams;

  await deleteInstructorCourse(courseId, auth);
  sendNoContent(res);
};

export default deleteCourseController;
