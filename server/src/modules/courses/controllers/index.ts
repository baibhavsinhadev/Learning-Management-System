import createCourseController from "#app/modules/courses/controllers/create-course.controller";
import updateCourseController from "#app/modules/courses/controllers/update-course.controller";
import deleteCourseController from "#app/modules/courses/controllers/delete-course.controller";
import getCourseController from "#app/modules/courses/controllers/get-course.controller";
import getCoursesController from "#app/modules/courses/controllers/get-courses.controller";
import getCategoriesController from "#app/modules/courses/controllers/get-categories.controller";

import getInstructorCoursesController from "#app/modules/courses/controllers/get-instructor-courses.controller";

import getInstructorCourseController from "#app/modules/courses/controllers/get-instructor-course.controller";

import uploadThumbnailController from "#app/modules/courses/controllers/upload-thumbnail.controller";

import deleteThumbnailController from "#app/modules/courses/controllers/delete-thumbnail.controller";

import publishInstructorCourseController from "#app/modules/courses/controllers/publish-course.controller";

export {
  createCourseController,
  updateCourseController,
  deleteCourseController,
  getCourseController,
  getCoursesController,
  getCategoriesController,
  getInstructorCoursesController,
  getInstructorCourseController,
  uploadThumbnailController,
  deleteThumbnailController,
  publishInstructorCourseController,
};
