import assert from "node:assert/strict";

import { Types } from "mongoose";

import { COURSE_CURRENCY } from "#app/modules/courses/course.constants";

import { toInstructorDashboardStatsDTO } from "#app/modules/instructors/utils/dashboard-stats.mapper";

import {
  buildInstructorCourseStatsPipeline,
  buildInstructorEnrollmentStatsPipeline,
} from "#app/modules/instructors/utils/dashboard-stats-pipeline";

const emptyCourseStats = {
  totalCourses: 0,
  publishedCourses: 0,
  draftCourses: 0,
  totalLectures: 0,
  totalDurationSeconds: 0,
};

const emptyEnrollmentStats = {
  totalStudents: 0,
  totalEnrollments: 0,
  completedEnrollments: 0,
  recordedRevenue: 0,
};

const courseStats = {
  totalCourses: 5,
  publishedCourses: 3,
  draftCourses: 2,
  totalLectures: 30,
  totalDurationSeconds: 18_000,
};

const enrollmentStats = {
  totalStudents: 10,
  totalEnrollments: 15,
  completedEnrollments: 6,
  recordedRevenue: 0,
};

// 1. Empty instructor dashboard.
assert.deepEqual(
  toInstructorDashboardStatsDTO(emptyCourseStats, emptyEnrollmentStats),
  {
    ...emptyCourseStats,
    ...emptyEnrollmentStats,
    incompleteEnrollments: 0,
    completionRate: 0,
    currency: COURSE_CURRENCY,
  },
);

// 2. Instructor with courses but no students.
const noStudents = toInstructorDashboardStatsDTO(
  courseStats,
  emptyEnrollmentStats,
);

assert.equal(noStudents.totalCourses, 5);
assert.equal(noStudents.completionRate, 0);

// 3. Partial completion.
const partial = toInstructorDashboardStatsDTO(courseStats, enrollmentStats);

assert.equal(partial.completionRate, 40);
assert.equal(partial.incompleteEnrollments, 9);

// 4. Full completion.
const fullyCompleted = toInstructorDashboardStatsDTO(courseStats, {
  ...enrollmentStats,
  completedEnrollments: 15,
});

assert.equal(fullyCompleted.completionRate, 100);
assert.equal(fullyCompleted.incompleteEnrollments, 0);

// 5. No completed enrollments.
const notCompleted = toInstructorDashboardStatsDTO(courseStats, {
  ...enrollmentStats,
  completedEnrollments: 0,
});

assert.equal(notCompleted.completionRate, 0);
assert.equal(notCompleted.incompleteEnrollments, 15);

// 6. Percentage rounding.
const rounded = toInstructorDashboardStatsDTO(courseStats, {
  ...enrollmentStats,
  totalStudents: 3,
  totalEnrollments: 3,
  completedEnrollments: 2,
});

assert.equal(rounded.completionRate, 66.67);

// 7. Revenue remains in minor currency units.
const revenue = toInstructorDashboardStatsDTO(courseStats, {
  ...enrollmentStats,
  recordedRevenue: 12_500,
});

assert.equal(revenue.recordedRevenue, 12_500);
assert.equal(revenue.currency, COURSE_CURRENCY);

// 8. Unique students and enrollments remain distinct.
assert.equal(partial.totalStudents, 10);
assert.equal(partial.totalEnrollments, 15);

// 9. Course pipeline ownership filter.
const instructorId = new Types.ObjectId();

const coursePipeline = buildInstructorCourseStatsPipeline(
  instructorId.toString(),
);

assert.deepEqual(coursePipeline[0], {
  $match: {
    instructor: instructorId,
  },
});

// 10. Enrollment pipeline ownership filter.
const enrollmentPipeline = buildInstructorEnrollmentStatsPipeline(
  instructorId.toString(),
);

assert.deepEqual(enrollmentPipeline[0], {
  $match: {
    instructor: instructorId,
  },
});

process.stdout.write(
  "All 10 instructor dashboard statistics test scenarios passed.\n",
);
