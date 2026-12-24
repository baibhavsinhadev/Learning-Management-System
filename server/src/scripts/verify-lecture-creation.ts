import "dotenv/config";

import assert from "node:assert/strict";

import mongoose from "#app/config/mongoose";

import { Types } from "mongoose";

import { Course } from "#app/modules/courses/course.model";

import { COURSE_LEVELS } from "#app/modules/courses/course.constants";

import { USER_ROLES } from "#app/constants/roles.constants";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { createInstructorLecture } from "#app/modules/lectures/services/index";

import { appendOwnedCourseLecture } from "#app/modules/lectures/lecture.repository";

import { verifiedLectureMediaSchema } from "#app/modules/lectures/validation/index";

import type {
  ICourseLecture,
  VerifiedLectureMedia,
} from "#app/modules/lectures/lecture.types";

const instructorId = new Types.ObjectId();

const anotherInstructorId = new Types.ObjectId();

const courseId = new Types.ObjectId();

const now = new Date().toISOString();

const auth: AuthenticationContext = {
  userId: instructorId.toString(),

  sessionId: new Types.ObjectId().toString(),

  user: {
    _id: instructorId.toString(),
    name: "Test Instructor",
    email: "lecture-test@example.com",
    role: USER_ROLES.INSTRUCTOR,
    created_at: now,
    updated_at: now,
  },
};

const media: VerifiedLectureMedia = {
  video: {
    publicId: "test/react-introduction",
    url: "https://example.com/react.mp4",
  },

  durationSeconds: 600,
};

let passed = 0;

async function test(
  name: string,
  callback: () => Promise<void>,
): Promise<void> {
  await callback();

  passed += 1;

  console.log(`PASS: ${name}`);
}

function makeLecture(): ICourseLecture {
  return {
    _id: new Types.ObjectId(),
    title: "Test Lecture",
    video: media.video,
    durationSeconds: 600,
    freePreview: false,
  };
}

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is required.");
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Do not run this script in production.");
  }

  await mongoose.connect(uri, {
    dbName: "greatskills_lecture_test",
  });

  try {
    await Course.create({
      _id: courseId,

      title: "Lecture Creation Test Course",

      description: "A disposable course for testing lecture creation.",

      category: "Testing",

      level: COURSE_LEVELS.BEGINNER,

      price: 0,

      instructor: instructorId,
    });

    await test("Accepts valid internal media metadata", async () => {
      assert.equal(verifiedLectureMediaSchema.safeParse(media).success, true);
    });

    await test("Creates lecture successfully", async () => {
      const result = await createInstructorLecture(
        courseId.toString(),
        {
          title: "Introduction to React",
          freePreview: true,
        },
        media,
        auth,
      );

      assert.equal(result.lectureCount, 1);

      assert.equal(result.totalDurationSeconds, 600);

      assert.equal(result.lectures[0]?.title, "Introduction to React");

      assert.equal(result.lectures[0]?.freePreview, true);

      assert.ok(result.lectures[0]?._id);
    });

    await test("Persists lecture in MongoDB", async () => {
      const course = await Course.findById(courseId);

      assert.ok(course);

      assert.equal(course.lectures.length, 1);

      assert.equal(course.lectures[0]?.video.publicId, media.video.publicId);
    });

    await test("Appends lectures in curriculum order", async () => {
      const result = await createInstructorLecture(
        courseId.toString(),
        {
          title: "React Components",
          freePreview: false,
        },
        {
          ...media,
          durationSeconds: 900,
        },
        auth,
      );

      assert.equal(result.lectureCount, 2);

      assert.equal(result.totalDurationSeconds, 1500);

      assert.equal(result.lectures[1]?.title, "React Components");

      assert.notEqual(result.lectures[0]?._id, result.lectures[1]?._id);
    });

    await test("Rejects another instructor", async () => {
      const otherAuth: AuthenticationContext = {
        ...auth,
        userId: anotherInstructorId.toString(),

        user: {
          ...auth.user,
          _id: anotherInstructorId.toString(),
        },
      };

      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Unauthorized Lecture",
            freePreview: false,
          },
          media,
          otherAuth,
        ),
      );
    });

    await test("Rejects student role", async () => {
      const studentAuth: AuthenticationContext = {
        ...auth,
        user: {
          ...auth.user,
          role: USER_ROLES.STUDENT,
        },
      };

      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Unauthorized Lecture",
            freePreview: false,
          },
          media,
          studentAuth,
        ),
      );
    });

    await test("Rejects invalid media duration", async () => {
      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Invalid Duration",
            freePreview: false,
          },
          {
            ...media,
            durationSeconds: 0,
          },
          auth,
        ),
      );
    });

    await test("Rejects insecure media URL", async () => {
      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Invalid Video",
            freePreview: false,
          },
          {
            ...media,
            video: {
              ...media.video,
              url: "http://example.com/video.mp4",
            },
          },
          auth,
        ),
      );
    });

    await test("Rejects nonexistent course", async () => {
      await assert.rejects(
        createInstructorLecture(
          new Types.ObjectId().toString(),
          {
            title: "Missing Course",
            freePreview: false,
          },
          media,
          auth,
        ),
      );
    });

    await test("Failed requests do not modify curriculum", async () => {
      const course = await Course.findById(courseId);

      assert.ok(course);

      assert.equal(course.lectures.length, 2);
    });

    await test("Atomic update enforces lecture limit", async () => {
      const course = await Course.findById(courseId);

      assert.ok(course);

      course.lectures = Array.from({ length: 199 }, makeLecture);

      await course.save();

      const results = await Promise.all([
        appendOwnedCourseLecture({
          courseId: courseId.toString(),
          instructorId: instructorId.toString(),
          lecture: makeLecture(),
        }),

        appendOwnedCourseLecture({
          courseId: courseId.toString(),
          instructorId: instructorId.toString(),
          lecture: makeLecture(),
        }),
      ]);

      assert.equal(results.filter((result) => result !== null).length, 1);

      const updated = await Course.findById(courseId);

      assert.ok(updated);

      assert.equal(updated.lectures.length, 200);
    });

    await test("Rejects creation at maximum capacity", async () => {
      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Excess Lecture",
            freePreview: false,
          },
          media,
          auth,
        ),
      );
    });

    console.log(`\nAll ${passed} lecture creation tests passed.`);
  } finally {
    try {
      await Course.deleteOne({
        _id: courseId,
      });
    } finally {
      await mongoose.disconnect();
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
