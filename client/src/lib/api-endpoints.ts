const COURSES = "/courses";

const coursePath = (courseId: string) =>
  `${COURSES}/${encodeURIComponent(courseId)}`;

const lecturesPath = (courseId: string) => `${coursePath(courseId)}/lectures`;

const lecturePath = (courseId: string, lectureId: string) =>
  `${lecturesPath(courseId)}/${encodeURIComponent(lectureId)}`;

export const COURSE_ENDPOINTS = {
  ROOT: COURSES,
  CATEGORIES: `${COURSES}/categories`,
  INSTRUCTOR: `${COURSES}/instructor`,
  DETAIL: coursePath,

  INSTRUCTOR_DETAIL: (courseId: string) =>
    `${COURSES}/instructor/${encodeURIComponent(courseId)}`,

  THUMBNAIL: (courseId: string) => `${coursePath(courseId)}/thumbnail`,
  PUBLISH: (courseId: string) => `${coursePath(courseId)}/publish`,
} as const;

export const LECTURE_ENDPOINTS = {
  ROOT: lecturesPath,
  DETAIL: lecturePath,
  REORDER: (courseId: string) => `${lecturesPath(courseId)}/reorder`,

  VIDEO: (courseId: string, lectureId: string) =>
    `${lecturePath(courseId, lectureId)}/video`,

  PLAYBACK: (courseId: string, lectureId: string) =>
    `${lecturePath(courseId, lectureId)}/playback`,
} as const;
