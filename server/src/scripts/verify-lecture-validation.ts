import assert from "node:assert/strict";

import {
  createLectureSchema,
  updateLectureSchema,
  lectureParamsSchema,
  lectureDurationSchema,
  reorderLecturesSchema,
} from "#app/modules/lectures/validation/index";

const COURSE_ID = "507f1f77bcf86cd799439011";

const LECTURE_ID = "507f1f77bcf86cd799439012";

const SECOND_LECTURE_ID = "507f1f77bcf86cd799439013";

let passed = 0;

function test(name: string, callback: () => void): void {
  callback();

  passed += 1;

  console.log(`PASS: ${name}`);
}

// Creation validation

test("Accepts valid lecture metadata", () => {
  const result = createLectureSchema.safeParse({
    title: "Introduction to React",
    freePreview: true,
  });

  assert.equal(result.success, true);
});

test("Trims lecture title", () => {
  const result = createLectureSchema.parse({
    title: "  React Hooks  ",
  });

  assert.equal(result.title, "React Hooks");
});

test("Defaults freePreview to false", () => {
  const result = createLectureSchema.parse({
    title: "React Hooks",
  });

  assert.equal(result.freePreview, false);
});

test("Rejects short lecture title", () => {
  assert.equal(
    createLectureSchema.safeParse({
      title: "Hi",
    }).success,
    false,
  );
});

test("Rejects excessively long lecture title", () => {
  assert.equal(
    createLectureSchema.safeParse({
      title: "a".repeat(151),
    }).success,
    false,
  );
});

test("Rejects string boolean values", () => {
  assert.equal(
    createLectureSchema.safeParse({
      title: "React Hooks",
      freePreview: "false",
    }).success,
    false,
  );
});

test("Rejects client-supplied video URL", () => {
  assert.equal(
    createLectureSchema.safeParse({
      title: "React Hooks",
      videoUrl: "https://example.com/video.mp4",
    }).success,
    false,
  );
});

test("Rejects client-supplied duration", () => {
  assert.equal(
    createLectureSchema.safeParse({
      title: "React Hooks",
      durationSeconds: 600,
    }).success,
    false,
  );
});

// Duration validation

test("Accepts valid video duration", () => {
  assert.equal(lectureDurationSchema.safeParse(600).success, true);
});

test("Rejects zero duration", () => {
  assert.equal(lectureDurationSchema.safeParse(0).success, false);
});

test("Rejects negative duration", () => {
  assert.equal(lectureDurationSchema.safeParse(-10).success, false);
});

test("Rejects fractional duration", () => {
  assert.equal(lectureDurationSchema.safeParse(10.5).success, false);
});

test("Rejects duration exceeding 24 hours", () => {
  assert.equal(lectureDurationSchema.safeParse(86401).success, false);
});

// Update validation

test("Accepts title update", () => {
  assert.equal(
    updateLectureSchema.safeParse({
      title: "Advanced React Hooks",
    }).success,
    true,
  );
});

test("Accepts disabling free preview", () => {
  assert.equal(
    updateLectureSchema.safeParse({
      freePreview: false,
    }).success,
    true,
  );
});

test("Rejects empty update", () => {
  assert.equal(updateLectureSchema.safeParse({}).success, false);
});

test("Rejects lecture ID modification", () => {
  assert.equal(
    updateLectureSchema.safeParse({
      _id: LECTURE_ID,
    }).success,
    false,
  );
});

// Parameter validation

test("Accepts valid route identifiers", () => {
  assert.equal(
    lectureParamsSchema.safeParse({
      courseId: COURSE_ID,
      lectureId: LECTURE_ID,
    }).success,
    true,
  );
});

test("Rejects invalid course identifier", () => {
  assert.equal(
    lectureParamsSchema.safeParse({
      courseId: "invalid",
      lectureId: LECTURE_ID,
    }).success,
    false,
  );
});

test("Rejects invalid lecture identifier", () => {
  assert.equal(
    lectureParamsSchema.safeParse({
      courseId: COURSE_ID,
      lectureId: "invalid",
    }).success,
    false,
  );
});

test("Normalizes uppercase identifiers", () => {
  const result = lectureParamsSchema.parse({
    courseId: COURSE_ID.toUpperCase(),
    lectureId: LECTURE_ID.toUpperCase(),
  });

  assert.equal(result.courseId, COURSE_ID);
  assert.equal(result.lectureId, LECTURE_ID);
});

// Reorder validation

test("Accepts valid lecture ordering", () => {
  assert.equal(
    reorderLecturesSchema.safeParse({
      lectureIds: [SECOND_LECTURE_ID, LECTURE_ID],
    }).success,
    true,
  );
});

test("Rejects duplicate lecture identifiers", () => {
  assert.equal(
    reorderLecturesSchema.safeParse({
      lectureIds: [LECTURE_ID, LECTURE_ID],
    }).success,
    false,
  );
});

test("Rejects duplicates with different casing", () => {
  assert.equal(
    reorderLecturesSchema.safeParse({
      lectureIds: [LECTURE_ID, LECTURE_ID.toUpperCase()],
    }).success,
    false,
  );
});

test("Rejects empty lecture ordering", () => {
  assert.equal(
    reorderLecturesSchema.safeParse({
      lectureIds: [],
    }).success,
    false,
  );
});

test("Rejects ordering exceeding lecture limit", () => {
  const lectureIds = Array.from({ length: 201 }, (_, index) =>
    index.toString(16).padStart(24, "0"),
  );

  assert.equal(
    reorderLecturesSchema.safeParse({
      lectureIds,
    }).success,
    false,
  );
});

test("Rejects malformed reorder identifiers", () => {
  assert.equal(
    reorderLecturesSchema.safeParse({
      lectureIds: ["invalid"],
    }).success,
    false,
  );
});

console.log(`\nAll ${passed} lecture validation tests passed.`);
