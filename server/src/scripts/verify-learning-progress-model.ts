import assert from "node:assert/strict";

import mongoose from "#app/config/mongoose";

import LearningProgress from "#app/modules/learning-progress/learning-progress.model";

import { LEARNING_PROGRESS_LIMITS } from "#app/modules/learning-progress/learning-progress.constants";

const enrollmentId = new mongoose.Types.ObjectId();

const lectureId = new mongoose.Types.ObjectId();

async function verifyLearningProgressModel() {
  // 1. Valid empty progress document.
  const emptyProgress = new LearningProgress({
    enrollment: enrollmentId,
  });

  await emptyProgress.validate();

  assert.equal(emptyProgress.completedLectureIds.length, 0);

  // 2. Valid completed lecture.
  const completedProgress = new LearningProgress({
    enrollment: enrollmentId,
    completedLectureIds: [lectureId],
  });

  await completedProgress.validate();

  assert.equal(completedProgress.completedLectureIds.length, 1);

  // 3. Multiple distinct completed lectures.
  const multipleLectures = new LearningProgress({
    enrollment: enrollmentId,
    completedLectureIds: [
      lectureId,
      new mongoose.Types.ObjectId(),
      new mongoose.Types.ObjectId(),
    ],
  });

  await multipleLectures.validate();

  // 4. Missing enrollment reference.
  await assert.rejects(new LearningProgress({}).validate());

  // 5. Invalid enrollment ID.
  await assert.rejects(
    new LearningProgress({
      enrollment: "invalid-id",
    }).validate(),
  );

  // 6. Invalid lecture ID.
  await assert.rejects(
    new LearningProgress({
      enrollment: enrollmentId,
      completedLectureIds: ["invalid-id"],
    }).validate(),
  );

  // 7. Duplicate lecture IDs.
  await assert.rejects(
    new LearningProgress({
      enrollment: enrollmentId,
      completedLectureIds: [lectureId, lectureId],
    }).validate(),
  );

  // 8. Maximum permitted lectures.
  const maximumLectures = Array.from(
    {
      length: LEARNING_PROGRESS_LIMITS.MAX_COMPLETED_LECTURES,
    },
    () => new mongoose.Types.ObjectId(),
  );

  await new LearningProgress({
    enrollment: enrollmentId,
    completedLectureIds: maximumLectures,
  }).validate();

  // 9. Exceeding the maximum lecture limit.
  await assert.rejects(
    new LearningProgress({
      enrollment: enrollmentId,
      completedLectureIds: [...maximumLectures, new mongoose.Types.ObjectId()],
    }).validate(),
  );

  // 10. Unique enrollment index declaration.
  const hasUniqueEnrollmentIndex = LearningProgress.schema
    .indexes()
    .some(
      ([fields, options]) => fields.enrollment === 1 && options.unique === true,
    );

  assert.equal(hasUniqueEnrollmentIndex, true);
  process.stdout.write("All learning progress model tests passed.\n");
}

verifyLearningProgressModel().catch((error: unknown) => {
  const message =
    error instanceof Error ? (error.stack ?? error.message) : String(error);

  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
