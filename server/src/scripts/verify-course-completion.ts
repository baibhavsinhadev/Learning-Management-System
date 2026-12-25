import assert from "node:assert/strict";

import {
  COURSE_PROGRESS_STATUSES,
  COURSE_COMPLETION_TRANSITIONS,
} from "#app/modules/learning-progress/learning-progress.constants";

import { calculateCourseProgress } from "#app/modules/learning-progress/utils/calculate-course-progress";

import { resolveCompletionTransition } from "#app/modules/learning-progress/utils/resolve-completion-transition";

const lectureIds = ["a", "b", "c"];

function calculate(completedLectureIds: string[], curriculum = lectureIds) {
  return calculateCourseProgress({
    lectureIds: curriculum,
    completedLectureIds,
  });
}

// 1. Not started.
assert.equal(calculate([]).status, COURSE_PROGRESS_STATUSES.NOT_STARTED);

// 2. In progress.
assert.equal(calculate(["a"]).status, COURSE_PROGRESS_STATUSES.IN_PROGRESS);

// 3. Completed.
assert.equal(calculate(lectureIds).status, COURSE_PROGRESS_STATUSES.COMPLETED);

// 4. Empty curriculum.
assert.equal(calculate([], []).status, COURSE_PROGRESS_STATUSES.NOT_STARTED);

// 5. Incomplete to incomplete.
assert.equal(
  resolveCompletionTransition(false, false),
  COURSE_COMPLETION_TRANSITIONS.NONE,
);

// 6. Incomplete to completed.
assert.equal(
  resolveCompletionTransition(false, true),
  COURSE_COMPLETION_TRANSITIONS.COMPLETED,
);

// 7. Repeated completion.
assert.equal(
  resolveCompletionTransition(true, true),
  COURSE_COMPLETION_TRANSITIONS.NONE,
);

// 8. Completion reversed.
assert.equal(
  resolveCompletionTransition(true, false),
  COURSE_COMPLETION_TRANSITIONS.REOPENED,
);

// 9. Complete the final lecture.
const before = calculate(["a", "b"]);
const after = calculate(["a", "b", "c"]);

assert.equal(
  resolveCompletionTransition(before.isCompleted, after.isCompleted),
  COURSE_COMPLETION_TRANSITIONS.COMPLETED,
);

// 10. Repeat final lecture completion.
assert.equal(
  resolveCompletionTransition(
    after.isCompleted,
    calculate(["a", "b", "c", "c"]).isCompleted,
  ),
  COURSE_COMPLETION_TRANSITIONS.NONE,
);

// 11. Mark a completed lecture incomplete.
const reopened = calculate(["a", "b"]);

assert.equal(
  resolveCompletionTransition(after.isCompleted, reopened.isCompleted),
  COURSE_COMPLETION_TRANSITIONS.REOPENED,
);

// 12. Complete a reopened course again.
assert.equal(
  resolveCompletionTransition(reopened.isCompleted, after.isCompleted),
  COURSE_COMPLETION_TRANSITIONS.COMPLETED,
);

// 13. Add a new lecture.
const expanded = calculate(lectureIds, [...lectureIds, "d"]);

assert.equal(expanded.isCompleted, false);
assert.equal(expanded.progressPercentage, 75);

// 14. Obsolete IDs cannot complete a course.
assert.equal(calculate(["a", "b", "deleted"]).isCompleted, false);

// 15. Complete a single-lecture course.
assert.equal(
  resolveCompletionTransition(
    calculate([], ["a"]).isCompleted,
    calculate(["a"], ["a"]).isCompleted,
  ),
  COURSE_COMPLETION_TRANSITIONS.COMPLETED,
);

// 16. Reverse single-lecture completion.
assert.equal(calculate([], ["a"]).status, COURSE_PROGRESS_STATUSES.NOT_STARTED);

process.stdout.write("All 16 course completion test scenarios passed.\n");
