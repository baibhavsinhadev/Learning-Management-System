import assert from "node:assert/strict";

import { Types } from "mongoose";

import { courseStudentsQuerySchema } from "#app/modules/instructors/validation/index";

import {
  getMonthlyTrendRange,
  fillMonthlyEnrollmentTrends,
} from "#app/modules/instructors/utils/monthly-enrollment-trends";

import {
  buildCourseEnrollmentStatsPipeline,
  buildCourseStudentsPipeline,
  buildMonthlyEnrollmentPipeline,
} from "#app/modules/instructors/utils/course-enrollment-pipeline";

// 1. Default query.
const defaults = courseStudentsQuerySchema.parse({});

assert.equal(defaults.page, 1);
assert.equal(defaults.limit, 12);
assert.equal(defaults.status, "active");

// 2. Valid pagination.
const paginated = courseStudentsQuerySchema.parse({
  page: "2",
  limit: "20",
  status: "all",
});

assert.equal(paginated.page, 2);
assert.equal(paginated.limit, 20);
assert.equal(paginated.status, "all");

// 3. Revoked enrollment filter.
assert.equal(
  courseStudentsQuerySchema.parse({
    status: "revoked",
  }).status,
  "revoked",
);

// 4. Invalid status.
assert.equal(
  courseStudentsQuerySchema.safeParse({
    status: "pending",
  }).success,
  false,
);

// 5. Invalid page.
assert.equal(
  courseStudentsQuerySchema.safeParse({
    page: "0",
  }).success,
  false,
);

// 6. Excessive page size.
assert.equal(
  courseStudentsQuerySchema.safeParse({
    limit: "101",
  }).success,
  false,
);

// 7. Unknown query parameter.
assert.equal(
  courseStudentsQuerySchema.safeParse({
    instructorId: "another-instructor",
  }).success,
  false,
);

const now = new Date("2026-12-25T10:30:00.000Z");

// 8. Monthly date range.
const range = getMonthlyTrendRange(now);

assert.equal(range.startDate.toISOString(), "2026-07-01T00:00:00.000Z");

assert.equal(range.endDate.toISOString(), "2027-01-01T00:00:00.000Z");

// 9. Missing months are zero-filled.
const trends = fillMonthlyEnrollmentTrends(
  [
    { month: "2026-07", enrollments: 12 },
    { month: "2026-12", enrollments: 36 },
  ],
  now,
);

assert.deepEqual(trends, [
  { month: "2026-07", enrollments: 12 },
  { month: "2026-08", enrollments: 0 },
  { month: "2026-09", enrollments: 0 },
  { month: "2026-10", enrollments: 0 },
  { month: "2026-11", enrollments: 0 },
  { month: "2026-12", enrollments: 36 },
]);

// 10. Empty enrollment history.
assert.equal(
  fillMonthlyEnrollmentTrends([], now).every(
    (record) => record.enrollments === 0,
  ),
  true,
);

// 11. Calendar year rollover.
const rollover = fillMonthlyEnrollmentTrends(
  [],
  new Date("2027-02-15T00:00:00.000Z"),
);

assert.equal(rollover[0]?.month, "2026-09");
assert.equal(rollover[5]?.month, "2027-02");

const courseId = new Types.ObjectId();

const lectureIds = [new Types.ObjectId(), new Types.ObjectId()];

// 12. Statistics pipeline course scope.
const statsPipeline = buildCourseEnrollmentStatsPipeline(
  courseId.toString(),
  lectureIds,
);

assert.deepEqual(statsPipeline[0], {
  $match: {
    course: courseId,
  },
});

// 13. Active enrollment filter.
const studentsPipeline = buildCourseStudentsPipeline({
  courseId: courseId.toString(),
  lectureIds,
  status: "active",
  skip: 0,
  limit: 12,
});

assert.deepEqual(studentsPipeline[0], {
  $match: {
    course: courseId,
    status: "active",
  },
});

// 14. All enrollment statuses.
const allStudentsPipeline = buildCourseStudentsPipeline({
  courseId: courseId.toString(),
  lectureIds,
  status: "all",
  skip: 0,
  limit: 12,
});

assert.deepEqual(allStudentsPipeline[0], {
  $match: {
    course: courseId,
  },
});

// 15. Monthly pipeline date boundaries.
const monthlyPipeline = buildMonthlyEnrollmentPipeline(
  courseId.toString(),
  range.startDate,
  range.endDate,
);

assert.deepEqual(monthlyPipeline[0], {
  $match: {
    course: courseId,

    enrolledAt: {
      $gte: range.startDate,
      $lt: range.endDate,
    },
  },
});

process.stdout.write(
  "All 15 course enrollment statistics test scenarios passed.\n",
);
