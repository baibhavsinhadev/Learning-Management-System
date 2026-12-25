import assert from "node:assert/strict";

import { updateLectureProgressSchema } from "#app/modules/learning-progress/validation/index";

import { lectureParamsSchema } from "#app/modules/lectures/validation/index";

const courseId = "676c00000000000000000001";
const lectureId = "676c00000000000000000002";

// Valid completion.
assert.deepEqual(
  updateLectureProgressSchema.parse({
    completed: true,
  }),
  {
    completed: true,
  },
);

// Valid incomplete state.
assert.deepEqual(
  updateLectureProgressSchema.parse({
    completed: false,
  }),
  {
    completed: false,
  },
);

const invalidBodies: unknown[] = [
  {},
  null,
  [],
  true,
  { completed: "true" },
  { completed: "false" },
  { completed: 1 },
  { completed: 0 },
  { completed: null },
  { completed: undefined },
  { completed: [] },
  { completed: {} },
  {
    completed: true,
    studentId: courseId,
  },
  {
    completed: true,
    enrollmentId: courseId,
  },
  {
    completed: true,
    lectureId,
  },
];

for (const body of invalidBodies) {
  assert.equal(updateLectureProgressSchema.safeParse(body).success, false);
}

// Valid route parameters.
assert.equal(
  lectureParamsSchema.safeParse({
    courseId,
    lectureId,
  }).success,
  true,
);

// Invalid course ID.
assert.equal(
  lectureParamsSchema.safeParse({
    courseId: "invalid",
    lectureId,
  }).success,
  false,
);

// Invalid lecture ID.
assert.equal(
  lectureParamsSchema.safeParse({
    courseId,
    lectureId: "invalid",
  }).success,
  false,
);

// Missing lecture ID.
assert.equal(
  lectureParamsSchema.safeParse({
    courseId,
  }).success,
  false,
);

process.stdout.write("All 21 lecture progress validation tests passed.\n");
