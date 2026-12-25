import "dotenv/config";

import assert from "node:assert/strict";

import mongoose from "#app/config/mongoose";

import { USER_ROLES } from "#app/constants/roles.constants";

import { COURSE_STATUSES } from "#app/modules/courses/course.constants";

import { resolveLecturePlaybackAccess } from "#app/modules/lectures/utils/playback-access";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import type {
  ICourseLecture,
  LecturePlaybackSource,
} from "#app/modules/lectures/lecture.types";

function main(): void {
  const instructorId = new mongoose.Types.ObjectId();

  const courseId = new mongoose.Types.ObjectId();

  const lecture: ICourseLecture = {
    _id: new mongoose.Types.ObjectId(),
    title: "React Fundamentals",
    durationSeconds: 600,
    freePreview: true,

    video: {
      publicId: "test/video",
      url: "https://example.com/video.mp4",
    },
  };

  const publishedCourse: LecturePlaybackSource = {
    _id: courseId,
    instructor: instructorId,
    status: COURSE_STATUSES.PUBLISHED,
    lectures: [lecture],
  };

  const draftCourse: LecturePlaybackSource = {
    ...publishedCourse,
    status: COURSE_STATUSES.DRAFT,
  };

  // Minimal authentication fixtures for policy testing.
  // These are not real authenticated sessions.

  const owner = {
    userId: instructorId.toString(),
    user: {
      role: USER_ROLES.INSTRUCTOR,
    },
  } as AuthenticationContext;

  const student = {
    userId: new mongoose.Types.ObjectId().toString(),
    user: {
      role: USER_ROLES.STUDENT,
    },
  } as AuthenticationContext;

  const otherInstructor = {
    userId: new mongoose.Types.ObjectId().toString(),
    user: {
      role: USER_ROLES.INSTRUCTOR,
    },
  } as AuthenticationContext;

  const protectedLecture: ICourseLecture = {
    ...lecture,
    freePreview: false,
  };

  assert.equal(
    resolveLecturePlaybackAccess(publishedCourse, lecture),
    "free_preview",
  );

  console.log("PASS: Guest free-preview access.");

  assert.equal(
    resolveLecturePlaybackAccess(publishedCourse, protectedLecture),
    "forbidden",
  );

  console.log("PASS: Guest protected lecture denied.");

  assert.equal(
    resolveLecturePlaybackAccess(publishedCourse, lecture, student),
    "free_preview",
  );

  console.log("PASS: Student free-preview access.");

  assert.equal(
    resolveLecturePlaybackAccess(publishedCourse, protectedLecture, student),
    "forbidden",
  );

  console.log("PASS: Unenrolled student denied.");

  assert.equal(
    resolveLecturePlaybackAccess(publishedCourse, protectedLecture, owner),
    "owner",
  );

  console.log("PASS: Course owner access.");

  assert.equal(
    resolveLecturePlaybackAccess(draftCourse, protectedLecture, owner),
    "owner",
  );

  console.log("PASS: Draft course owner access.");

  assert.equal(resolveLecturePlaybackAccess(draftCourse, lecture), "hidden");
  console.log("PASS: Guest draft access denied.");

  assert.equal(
    resolveLecturePlaybackAccess(draftCourse, lecture, student),
    "hidden",
  );

  console.log("PASS: Student draft access denied.");

  assert.equal(
    resolveLecturePlaybackAccess(
      publishedCourse,
      protectedLecture,
      otherInstructor,
    ),
    "forbidden",
  );

  console.log("PASS: Other instructor denied.");

  assert.equal(
    resolveLecturePlaybackAccess(draftCourse, lecture, otherInstructor),
    "hidden",
  );

  console.log("PASS: Draft course hidden.");

  assert.equal(
    resolveLecturePlaybackAccess(publishedCourse, lecture, otherInstructor),
    "free_preview",
  );

  console.log("PASS: Other instructor free-preview access.");
  console.log("\nAll playback policy tests passed.");
}

main();
