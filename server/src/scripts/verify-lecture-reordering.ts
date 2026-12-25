import "dotenv/config";

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import mongoose from "#app/config/mongoose";
import { env } from "#app/config/env";

import { Course } from "#app/modules/courses/course.model";

import {
  reorderOwnedCourseLectures,
  updateOwnedCourseLecture,
} from "#app/modules/lectures/lecture.repository";

import { reorderLecturesSchema } from "#app/modules/lectures/validation/index";

async function main(): Promise<void> {
  if (env.NODE_ENV === "production") {
    throw new Error("Lecture reordering tests cannot run in production.");
  }

  const databaseName = `gs_rt_${randomUUID().replaceAll("-", "")}`;
  const courseId = new mongoose.Types.ObjectId();
  const instructorId = new mongoose.Types.ObjectId();

  const lectures = [
    {
      _id: new mongoose.Types.ObjectId(),
      title: "Introduction to React",
      freePreview: true,
      durationSeconds: 300,
      video: {
        publicId: "test/lecture-a",
        url: "https://example.com/lecture-a.mp4",
      },
    },
    {
      _id: new mongoose.Types.ObjectId(),
      title: "Components and JSX",
      freePreview: false,
      durationSeconds: 600,
      video: {
        publicId: "test/lecture-b",
        url: "https://example.com/lecture-b.mp4",
      },
    },
    {
      _id: new mongoose.Types.ObjectId(),
      title: "React Hooks",
      freePreview: false,
      durationSeconds: 900,
      video: {
        publicId: "test/lecture-c",
        url: "https://example.com/lecture-c.mp4",
      },
    },
  ];

  await mongoose.connect(env.MONGODB_URI, { dbName: databaseName });

  try {
    await Course.init();

    // Insert an isolated repository test fixture.
    // This intentionally bypasses course creation validation.
    await Course.collection.insertOne({
      _id: courseId,
      instructor: instructorId,
      title: "Lecture Reordering Test",
      status: "draft",
      lectures,
      created_at: new Date(),
      updated_at: new Date(),
    });

    const originalIds = lectures.map((lecture) => lecture._id.toString());
    const reorderedIds = [...originalIds].reverse();

    const options = {
      courseId: courseId.toString(),
      instructorId: instructorId.toString(),
      expectedLectureIds: originalIds,
      orderedLectureIds: reorderedIds,
    };

    assert.equal(
      reorderLecturesSchema.safeParse({
        lectureIds: reorderedIds,
      }).success,
      true,
    );

    console.log("PASS: Valid reorder schema.");

    assert.equal(
      reorderLecturesSchema.safeParse({
        lectureIds: [originalIds[0], originalIds[0]],
      }).success,
      false,
    );

    console.log("PASS: Duplicate IDs rejected.");

    const reordered = await reorderOwnedCourseLectures(options);

    assert.ok(reordered);

    assert.deepEqual(
      reordered.lectures.map((lecture) => lecture._id.toString()),
      reorderedIds,
    );

    console.log("PASS: Atomic lecture reordering.");

    assert.equal(reordered.lectures.length, 3);

    assert.equal(
      reordered.lectures.reduce(
        (total, lecture) => total + lecture.durationSeconds,
        0,
      ),
      1800,
    );

    console.log("PASS: Lecture count and duration preserved.");

    for (const lecture of reordered.lectures) {
      const original = lectures.find((item) => item._id.equals(lecture._id));

      assert.ok(original);
      assert.deepEqual(lecture.video, original.video);
      assert.equal(lecture.title, original.title);
      assert.equal(lecture.freePreview, original.freePreview);
    }

    console.log("PASS: Lecture metadata and media preserved.");

    const stale = await reorderOwnedCourseLectures(options);

    assert.equal(stale, null);
    console.log("PASS: Stale curriculum rejected.");

    const unauthorized = await reorderOwnedCourseLectures({
      ...options,
      instructorId: new mongoose.Types.ObjectId().toString(),
      expectedLectureIds: reorderedIds,
      orderedLectureIds: originalIds,
    });

    assert.equal(unauthorized, null);
    console.log("PASS: Ownership protected.");

    const missing = await reorderOwnedCourseLectures({
      ...options,
      expectedLectureIds: reorderedIds,
      orderedLectureIds: originalIds.slice(0, 2),
    });

    assert.equal(missing, null);
    console.log("PASS: Missing lectures rejected.");

    const unknown = await reorderOwnedCourseLectures({
      ...options,
      expectedLectureIds: reorderedIds,
      orderedLectureIds: [
        ...originalIds.slice(0, 2),
        new mongoose.Types.ObjectId().toString(),
      ],
    });

    assert.equal(unknown, null);
    console.log("PASS: Unknown lectures rejected.");

    // Simulate metadata changing after the curriculum
    // order has already been read.
    const updated = await updateOwnedCourseLecture({
      courseId: courseId.toString(),
      instructorId: instructorId.toString(),
      lectureId: lectures[0]!._id.toString(),

      input: {
        title: "Updated React Introduction",
      },
    });

    assert.ok(updated);

    const restored = await reorderOwnedCourseLectures({
      ...options,
      expectedLectureIds: reorderedIds,
      orderedLectureIds: originalIds,
    });

    assert.ok(restored);
    assert.equal(restored.lectures[0]?.title, "Updated React Introduction");
    console.log("PASS: Concurrent metadata changes preserved.");

    // Competing reorder operations with the same
    // expected curriculum.
    const alternativeIds = [
      ...originalIds.slice(1),
      ...originalIds.slice(0, 1),
    ];

    const competingResults = await Promise.all([
      reorderOwnedCourseLectures({
        ...options,
        orderedLectureIds: reorderedIds,
      }),

      reorderOwnedCourseLectures({
        ...options,
        orderedLectureIds: alternativeIds,
      }),
    ]);

    assert.equal(competingResults.filter(Boolean).length, 1);
    console.log("PASS: Competing reorder operations protected.");
    console.log("\nAll lecture reordering tests passed.");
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
