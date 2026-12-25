import createInstructorCourse from "#app/modules/courses/services/create-course.service";
import updateInstructorCourse from "#app/modules/courses/services/update-course.service";
import deleteInstructorCourse from "#app/modules/courses/services/delete-course.service";

import getPublishedCourseDetails from "#app/modules/courses/services/get-course.service";
import getPublishedCourses from "#app/modules/courses/services/get-courses.service";
import getPublishedCourseCategories from "#app/modules/courses/services/get-categories.service";

import getInstructorCourses from "#app/modules/courses/services/get-instructor-courses.service";
import getInstructorCourse from "#app/modules/courses/services/get-instructor-course.service";

import uploadCourseThumbnail from "./upload-thumbnail.service.js";
import deleteCourseThumbnail from "./delete-thumbnail.service.js";

import publishInstructorCourse from "./publish-course.service.js";

export {
  createInstructorCourse,
  updateInstructorCourse,
  deleteInstructorCourse,
  getPublishedCourseDetails,
  getPublishedCourses,
  getPublishedCourseCategories,
  getInstructorCourses,
  getInstructorCourse,
  uploadCourseThumbnail,
  deleteCourseThumbnail,
  publishInstructorCourse,
};
