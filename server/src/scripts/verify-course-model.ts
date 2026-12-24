import assert from "node:assert/strict";

import mongoose from "#app/config/mongoose";

import { Course } from "#app/modules/courses/course.model";

import {
  COURSE_CURRENCY,
  COURSE_LEVELS,
  COURSE_STATUSES,
} from "#app/modules/courses/course.constants";

const validCourse = {
  title: "Complete React Development",
  description: "Learn React development by building practical applications.",
  category: "Web Development",
  level: COURSE_LEVELS.BEGINNER,
  price: 4999,
  instructor: new mongoose.Types.ObjectId(),
};

async function verifyCourseModel(): Promise<void> {
  const course = new Course(validCourse);

  await course.validate();

  assert.equal(course.status, COURSE_STATUSES.DRAFT);
  assert.equal(course.currency, COURSE_CURRENCY);
  assert.equal(course.thumbnail, null);
  assert.equal(course.lectures.length, 0);

  console.log("PASS: Valid draft course and default values");

  await assert.rejects(
    new Course({
      ...validCourse,
      title: "Hi",
    }).validate(),
  );

  console.log("PASS: Invalid title rejected");

  await assert.rejects(
    new Course({
      ...validCourse,
      price: -100,
    }).validate(),
  );

  console.log("PASS: Negative price rejected");

  await assert.rejects(
    new Course({
      ...validCourse,
      price: 49.99,
    }).validate(),
  );

  console.log("PASS: Fractional price rejected");

  await assert.rejects(
    new Course({
      ...validCourse,
      level: "Expert",
    }).validate(),
  );

  console.log("PASS: Invalid difficulty rejected");

  await assert.rejects(
    new Course({
      ...validCourse,
      instructor: "invalid-id",
    }).validate(),
  );

  console.log("PASS: Invalid instructor ID rejected");

  await assert.rejects(
    new Course({
      ...validCourse,
      status: COURSE_STATUSES.PUBLISHED,
    }).validate(),
  );

  console.log("PASS: Incomplete publication rejected");

  const publishedCourse = new Course({
    ...validCourse,

    status: COURSE_STATUSES.PUBLISHED,
    publishedAt: new Date(),

    thumbnail: {
      publicId: "test/thumbnail",
      url: "https://example.com/thumbnail.webp",
    },

    lectures: [
      {
        title: "Introduction to React",
        video: {
          publicId: "test/video",
          url: "https://example.com/video.mp4",
        },
        durationSeconds: 600,
        freePreview: true,
      },
    ],
  });

  await publishedCourse.validate();

  assert.ok(publishedCourse.lectures[0]?._id);

  const hydratedCourse = Course.hydrate(course.toObject());
  hydratedCourse.price = 2999;

  await hydratedCourse.validate();

  assert.equal(hydratedCourse.currency, COURSE_CURRENCY);
  assert.equal(hydratedCourse.price, 2999);

  console.log("PASS: Existing course update validation");

  console.log("PASS: Valid published course");
  console.log("\nAll 9 course model checks passed.");
}

void verifyCourseModel().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
