import assert from "node:assert/strict";

import { calculateCourseProgress } from "#app/modules/learning-progress/utils/calculate-course-progress";

const lectureIds = ["a", "b", "c", "d", "e"];

function calculate(completedLectureIds: string[], curriculum = lectureIds) {
  return calculateCourseProgress({
    lectureIds: curriculum,
    completedLectureIds,
  });
}

// 1. Course not started.
assert.deepEqual(calculate([]), {
  status: "not_started",
  totalLectures: 5,
  completedLecturesCount: 0,
  remainingLecturesCount: 5,
  progressPercentage: 0,
  isCompleted: false,
  completedLectureIds: [],
  nextLectureId: "a",
});

// 2. Partially completed course.
assert.deepEqual(calculate(["a", "b"]), {
  totalLectures: 5,
  completedLecturesCount: 2,
  remainingLecturesCount: 3,
  progressPercentage: 40,
  isCompleted: false,
  completedLectureIds: ["a", "b"],
  nextLectureId: "c",
});

// 3. Fully completed course.
assert.deepEqual(calculate(lectureIds), {
  totalLectures: 5,
  completedLecturesCount: 5,
  remainingLecturesCount: 0,
  progressPercentage: 100,
  isCompleted: true,
  completedLectureIds: lectureIds,
  nextLectureId: null,
});

// 4. Duplicate completion IDs.
assert.equal(calculate(["a", "a", "b"]).completedLecturesCount, 2);

// 5. Obsolete lecture IDs.
assert.deepEqual(calculate(["a", "deleted-lecture"]).completedLectureIds, [
  "a",
]);

// 6. Empty curriculum.
assert.deepEqual(calculate(["a"], []), {
  totalLectures: 0,
  completedLecturesCount: 0,
  remainingLecturesCount: 0,
  progressPercentage: 0,
  isCompleted: false,
  completedLectureIds: [],
  nextLectureId: null,
});

// 7. Percentage rounding.
assert.equal(calculate(["a", "b"], ["a", "b", "c"]).progressPercentage, 66.67);

// 8. First incomplete lecture.
assert.equal(calculate(["b", "c", "e"]).nextLectureId, "a");

// 9. Completed IDs follow curriculum order.
assert.deepEqual(calculate(["e", "c", "a"]).completedLectureIds, [
  "a",
  "c",
  "e",
]);

// 10. Reordered curriculum.
assert.equal(calculate(["a"], ["c", "b", "a"]).nextLectureId, "c");

// 11. New lecture added after completion.
const expanded = calculate(lectureIds, [...lectureIds, "f"]);

assert.equal(expanded.isCompleted, false);
assert.equal(expanded.progressPercentage, 83.33);
assert.equal(expanded.nextLectureId, "f");

// 12. Incomplete lecture removed.
assert.equal(calculate(["a", "b"], ["a", "b"]).isCompleted, true);

// 13. Duplicate curriculum IDs.
assert.equal(calculate(["a"], ["a", "a", "b"]).totalLectures, 2);

// 14. All stored IDs are obsolete.
assert.equal(calculate(["deleted-1", "deleted-2"]).progressPercentage, 0);

// 15. Almost completed large course.
const largeCurriculum = Array.from(
  { length: 200 },
  (_, index) => `lecture-${index}`,
);

const almostCompleted = calculate(
  largeCurriculum.slice(0, 199),
  largeCurriculum,
);

assert.equal(almostCompleted.progressPercentage, 99.5);
assert.equal(almostCompleted.isCompleted, false);

// 16. Single lecture course.
assert.equal(calculate(["a"], ["a"]).isCompleted, true);

// 17. Input arrays remain unchanged.
const originalCurriculum = ["c", "b", "a"];
const originalCompleted = ["b", "a"];

calculate(originalCompleted, originalCurriculum);

assert.deepEqual(originalCurriculum, ["c", "b", "a"]);
assert.deepEqual(originalCompleted, ["b", "a"]);

process.stdout.write("All 17 course progress test scenarios passed.\n");
