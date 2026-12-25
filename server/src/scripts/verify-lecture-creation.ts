import "dotenv/config";

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { Types } from "mongoose";

import mongoose from "#app/config/mongoose";

import { USER_ROLES } from "#app/constants/roles.constants";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { Course } from "#app/modules/courses/course.model";
import { COURSE_LEVELS } from "#app/modules/courses/course.constants";

import { createInstructorLecture } from "#app/modules/lectures/services/index";

import { appendOwnedCourseLecture } from "#app/modules/lectures/lecture.repository";

import { verifiedLectureMediaSchema } from "#app/modules/lectures/validation/index";

import type {
  ICourseLecture,
  VerifiedLectureMedia,
} from "#app/modules/lectures/lecture.types";

import {
  MEDIA_UPLOAD_PURPOSES,
  MEDIA_UPLOAD_INTENT_STATUSES,
} from "#app/modules/media/media.constants";

import { MediaUploadIntent } from "#app/modules/media/media-upload-intent.model";

import { markMediaUploadUploaded } from "#app/modules/media/media-upload-intent.repository";

import reserveMediaUpload from "#app/modules/media/services/reserve-upload.service";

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

    video: {
      ...media.video,
      publicId: `test/${randomUUID()}`,
    },

    durationSeconds: 600,
    freePreview: false,
  };
}

async function prepareTestUpload(
  targetCourseId: string,
  testMedia: VerifiedLectureMedia,
  context: AuthenticationContext,
): Promise<{
  intentId: string;
  media: VerifiedLectureMedia;
}> {
  const reservation = await reserveMediaUpload({
    courseId: targetCourseId,
    instructorId: context.userId,
    purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_CREATION,
  });

  const confirmed = await markMediaUploadUploaded(reservation.intentId);

  assert.equal(confirmed, true);

  return {
    intentId: reservation.intentId,

    media: {
      ...testMedia,

      video: {
        ...testMedia.video,
        publicId: reservation.publicId,
      },
    },
  };
}

async function createTestInstructorLecture(
  targetCourseId: string,
  input: Parameters<typeof createInstructorLecture>[1],
  testMedia: VerifiedLectureMedia,
  context: AuthenticationContext,
): ReturnType<typeof createInstructorLecture> {
  const upload = await prepareTestUpload(targetCourseId, testMedia, context);

  return createInstructorLecture(
    targetCourseId,
    input,
    upload.media,
    context,
    upload.intentId,
  );
}

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is required.");
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Do not run this script in production.");
  }

  const databaseName = `gs_lt_${randomUUID().replaceAll("-", "")}`;

  await mongoose.connect(uri, {
    dbName: databaseName,
  });

  try {
    await Course.init();
    await MediaUploadIntent.init();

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
      const result = await createTestInstructorLecture(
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

      const lecture = course.lectures[0];

      assert.ok(lecture);

      assert.equal(lecture.video.url, media.video.url);

      assert.equal(lecture.durationSeconds, media.durationSeconds);

      const intent = await MediaUploadIntent.findOne({
        courseId,
        instructorId,
        publicId: lecture.video.publicId,
        purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_CREATION,
      })
        .lean()
        .exec();

      assert.ok(intent);

      assert.equal(intent.status, MEDIA_UPLOAD_INTENT_STATUSES.COMMITTED);

      assert.ok(intent.uploadedAt);
      assert.ok(intent.committedAt);
      assert.ok(intent.expiresAt);
    });

    await test("Appends lectures in curriculum order", async () => {
      const result = await createTestInstructorLecture(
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

      assert.equal(result.lectures[0]?.title, "Introduction to React");

      assert.equal(result.lectures[1]?.title, "React Components");

      assert.notEqual(result.lectures[0]?._id, result.lectures[1]?._id);
    });

    await test("Each lecture has a unique committed upload intent", async () => {
      const course = await Course.findById(courseId);

      assert.ok(course);

      assert.equal(course.lectures.length, 2);

      const publicIds = course.lectures.map(
        (lecture) => lecture.video.publicId,
      );

      assert.equal(new Set(publicIds).size, 2);

      const committedIntents = await MediaUploadIntent.find({
        courseId,
        instructorId,
        purpose: MEDIA_UPLOAD_PURPOSES.LECTURE_CREATION,
        status: MEDIA_UPLOAD_INTENT_STATUSES.COMMITTED,
      })
        .lean()
        .exec();

      assert.equal(committedIntents.length, 2);

      const committedPublicIds = committedIntents.map(
        (intent) => intent.publicId,
      );

      assert.deepEqual(new Set(committedPublicIds), new Set(publicIds));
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

      const upload = await prepareTestUpload(
        courseId.toString(),
        media,
        otherAuth,
      );

      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Unauthorized Lecture",
            freePreview: false,
          },
          upload.media,
          otherAuth,
          upload.intentId,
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

      const upload = await prepareTestUpload(
        courseId.toString(),
        media,
        studentAuth,
      );

      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Unauthorized Lecture",
            freePreview: false,
          },
          upload.media,
          studentAuth,
          upload.intentId,
        ),
      );
    });

    await test("Rejects invalid media duration", async () => {
      const upload = await prepareTestUpload(
        courseId.toString(),
        {
          ...media,
          durationSeconds: 0,
        },
        auth,
      );

      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Invalid Duration",
            freePreview: false,
          },
          upload.media,
          auth,
          upload.intentId,
        ),
      );
    });

    await test("Rejects insecure media URL", async () => {
      const upload = await prepareTestUpload(
        courseId.toString(),
        {
          ...media,

          video: {
            ...media.video,
            url: "http://example.com/video.mp4",
          },
        },
        auth,
      );

      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Invalid Video",
            freePreview: false,
          },
          upload.media,
          auth,
          upload.intentId,
        ),
      );
    });

    await test("Rejects nonexistent course", async () => {
      const missingCourseId = new Types.ObjectId().toString();

      const upload = await prepareTestUpload(missingCourseId, media, auth);

      await assert.rejects(
        createInstructorLecture(
          missingCourseId,
          {
            title: "Missing Course",
            freePreview: false,
          },
          upload.media,
          auth,
          upload.intentId,
        ),
      );
    });

    await test("Rejects mismatched upload identity", async () => {
      const upload = await prepareTestUpload(courseId.toString(), media, auth);

      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Mismatched Upload",
            freePreview: false,
          },
          {
            ...upload.media,

            video: {
              ...upload.media.video,
              publicId: `test/${randomUUID()}`,
            },
          },
          auth,
          upload.intentId,
        ),
      );

      const intent = await MediaUploadIntent.findById(upload.intentId)
        .lean()
        .exec();

      assert.ok(intent);

      assert.equal(intent.status, MEDIA_UPLOAD_INTENT_STATUSES.UPLOADED);

      assert.equal(intent.committedAt, null);
    });

    await test("Failed requests do not modify curriculum", async () => {
      const course = await Course.findById(courseId);

      assert.ok(course);

      assert.equal(course.lectures.length, 2);

      const totalDurationSeconds = course.lectures.reduce(
        (total, lecture) => total + lecture.durationSeconds,
        0,
      );

      assert.equal(totalDurationSeconds, 1500);

      const committedCount = await MediaUploadIntent.countDocuments({
        courseId,
        status: MEDIA_UPLOAD_INTENT_STATUSES.COMMITTED,
      });

      assert.equal(committedCount, 2);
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
      const upload = await prepareTestUpload(courseId.toString(), media, auth);

      await assert.rejects(
        createInstructorLecture(
          courseId.toString(),
          {
            title: "Excess Lecture",
            freePreview: false,
          },
          upload.media,
          auth,
          upload.intentId,
        ),
      );

      const course = await Course.findById(courseId);

      assert.ok(course);
      assert.equal(course.lectures.length, 200);

      const intent = await MediaUploadIntent.findById(upload.intentId)
        .lean()
        .exec();

      assert.ok(intent);
      assert.equal(intent.status, MEDIA_UPLOAD_INTENT_STATUSES.UPLOADED);
    });

    console.log(`\nAll ${passed} lecture creation tests passed.`);
  } finally {
    try {
      if (mongoose.connection.name === databaseName) {
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
