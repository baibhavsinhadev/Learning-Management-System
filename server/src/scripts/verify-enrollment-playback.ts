import assert from "node:assert/strict";
import { Types } from "mongoose";

import { USER_ROLES } from "#app/constants/roles.constants";

import { COURSE_STATUSES } from "#app/modules/courses/course.constants";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import type {
  ICourseLecture,
  LecturePlaybackSource,
} from "#app/modules/lectures/lecture.types";

import { resolveLecturePlaybackAccess } from "#app/modules/lectures/utils/playback-access";

const instructorId = new Types.ObjectId();
const studentId = new Types.ObjectId();

const publishedCourse = {
  instructor: instructorId,
  status: COURSE_STATUSES.PUBLISHED,
} as LecturePlaybackSource;

const draftCourse = {
  ...publishedCourse,
  status: COURSE_STATUSES.DRAFT,
} as LecturePlaybackSource;

const previewLecture = {
  freePreview: true,
} as ICourseLecture;

const protectedLecture = {
  freePreview: false,
} as ICourseLecture;

const student = {
  userId: studentId.toString(),
  user: {
    role: USER_ROLES.STUDENT,
  },
} as AuthenticationContext;

const owner = {
  userId: instructorId.toString(),
  user: {
    role: USER_ROLES.INSTRUCTOR,
  },
} as AuthenticationContext;

const otherInstructor = {
  userId: new Types.ObjectId().toString(),
  user: {
    role: USER_ROLES.INSTRUCTOR,
  },
} as AuthenticationContext;

// Guest preview
assert.equal(
  resolveLecturePlaybackAccess(publishedCourse, previewLecture),
  "free_preview",
);

// Guest protected lecture
assert.equal(
  resolveLecturePlaybackAccess(publishedCourse, protectedLecture),
  "forbidden",
);

// Unenrolled student
assert.equal(
  resolveLecturePlaybackAccess(
    publishedCourse,
    protectedLecture,
    student,
    false,
  ),
  "forbidden",
);

// Actively enrolled student
assert.equal(
  resolveLecturePlaybackAccess(
    publishedCourse,
    protectedLecture,
    student,
    true,
  ),
  "enrolled",
);

// Revoked student
assert.equal(
  resolveLecturePlaybackAccess(
    publishedCourse,
    protectedLecture,
    student,
    false,
  ),
  "forbidden",
);

// Revoked student can still watch previews
assert.equal(
  resolveLecturePlaybackAccess(publishedCourse, previewLecture, student, false),
  "free_preview",
);

// Enrollment cannot override draft visibility
assert.equal(
  resolveLecturePlaybackAccess(draftCourse, protectedLecture, student, true),
  "hidden",
);

// Owner can watch published lectures
assert.equal(
  resolveLecturePlaybackAccess(publishedCourse, protectedLecture, owner),
  "owner",
);

// Owner can watch draft lectures
assert.equal(
  resolveLecturePlaybackAccess(draftCourse, protectedLecture, owner),
  "owner",
);

// Other instructor cannot access protected lectures
assert.equal(
  resolveLecturePlaybackAccess(
    publishedCourse,
    protectedLecture,
    otherInstructor,
    true,
  ),
  "forbidden",
);

// Other instructor can watch free previews
assert.equal(
  resolveLecturePlaybackAccess(
    publishedCourse,
    previewLecture,
    otherInstructor,
  ),
  "free_preview",
);

// Guest cannot access draft previews
assert.equal(
  resolveLecturePlaybackAccess(draftCourse, previewLecture),
  "hidden",
);

// Guest cannot obtain access through enrollment flag
assert.equal(
  resolveLecturePlaybackAccess(
    publishedCourse,
    protectedLecture,
    undefined,
    true,
  ),
  "forbidden",
);

process.stdout.write("All enrollment playback authorization tests passed.\n");
