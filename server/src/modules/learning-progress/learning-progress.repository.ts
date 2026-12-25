import mongoose from "#app/config/mongoose";

import LearningProgress from "./learning-progress.model.js";

import { LEARNING_PROGRESS_LIMITS } from "./learning-progress.constants.js";

import type {
  ILearningProgress,
  MarkLectureCompletedInput,
  MarkLectureIncompleteInput,
} from "./learning-progress.types.js";

function isDuplicateProgressError(error: unknown): boolean {
  if (
    typeof error !== "object" ||
    error === null ||
    !("code" in error) ||
    error.code !== 11000 ||
    !("keyPattern" in error)
  ) {
    return false;
  }

  const keyPattern = error.keyPattern;

  return (
    typeof keyPattern === "object" &&
    keyPattern !== null &&
    "enrollment" in keyPattern &&
    keyPattern.enrollment === 1
  );
}

export async function findLearningProgress(
  enrollmentId: string,
): Promise<ILearningProgress | null> {
  if (!mongoose.isObjectIdOrHexString(enrollmentId)) return null;

  return LearningProgress.findOne({ enrollment: enrollmentId })
    .read("primary")
    .lean()
    .exec();
}

export async function markLectureCompleted(
  input: MarkLectureCompletedInput,
): Promise<ILearningProgress | null> {
  const { enrollmentId, lectureId } = input;

  if (
    !mongoose.isObjectIdOrHexString(enrollmentId) ||
    !mongoose.isObjectIdOrHexString(lectureId)
  ) {
    return null;
  }

  const enrollment = new mongoose.Types.ObjectId(enrollmentId);
  const lecture = new mongoose.Types.ObjectId(lectureId);

  const filter = {
    enrollment,

    $or: [
      { completedLectureIds: lecture },
      {
        [`completedLectureIds.${
          LEARNING_PROGRESS_LIMITS.MAX_COMPLETED_LECTURES - 1
        }`]: { $exists: false },
      },
    ],
  };

  const update = { $addToSet: { completedLectureIds: lecture } };

  try {
    return await LearningProgress.findOneAndUpdate(filter, update, {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    })
      .setOptions({ sanitizeFilter: false })
      .lean()
      .exec();
  } catch (error) {
    if (!isDuplicateProgressError(error)) {
      throw error;
    }

    // Handle concurrent creation of the progress
    // document without creating duplicate records.
    return LearningProgress.findOneAndUpdate(filter, update, {
      upsert: false,
      returnDocument: "after",
      runValidators: true,
    })
      .setOptions({ sanitizeFilter: false })
      .lean()
      .exec();
  }
}

export async function markLectureIncomplete(
  input: MarkLectureIncompleteInput,
): Promise<ILearningProgress | null> {
  const { enrollmentId, lectureId } = input;

  if (
    !mongoose.isObjectIdOrHexString(enrollmentId) ||
    !mongoose.isObjectIdOrHexString(lectureId)
  ) {
    return null;
  }

  return LearningProgress.findOneAndUpdate(
    { enrollment: enrollmentId },
    { $pull: { completedLectureIds: new mongoose.Types.ObjectId(lectureId) } },
    { returnDocument: "after", runValidators: true },
  )
    .lean()
    .exec();
}

export async function hasCompletedLecture(
  enrollmentId: string,
  lectureId: string,
): Promise<boolean> {
  if (
    !mongoose.isObjectIdOrHexString(enrollmentId) ||
    !mongoose.isObjectIdOrHexString(lectureId)
  ) {
    return false;
  }

  const progress = await LearningProgress.exists({
    enrollment: enrollmentId,
    completedLectureIds: lectureId,
  })
    .read("primary")
    .exec();

  return Boolean(progress);
}
