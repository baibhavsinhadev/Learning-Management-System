import mongoose from "#app/config/mongoose";

import LearningProgress from "./learning-progress.model.js";

import { LEARNING_PROGRESS_LIMITS } from "./learning-progress.constants.js";

import type {
  ILearningProgress,
  MarkLectureCompletedInput,
  MarkLectureIncompleteInput,
  LearningProgressMutationResult,
  UpdateLectureProgressInput,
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

type SetLectureCompletionInput = {
  enrollmentId: string;
} & Pick<UpdateLectureProgressInput, "lectureId" | "completed">;

const MAX_PROGRESS_UPDATE_ATTEMPTS = 5;

export async function setLectureCompletion(
  input: SetLectureCompletionInput,
): Promise<LearningProgressMutationResult | null> {
  const { enrollmentId, lectureId, completed } = input;

  if (
    !mongoose.isObjectIdOrHexString(enrollmentId) ||
    !mongoose.isObjectIdOrHexString(lectureId)
  ) {
    return null;
  }

  const enrollment = new mongoose.Types.ObjectId(enrollmentId);
  const lecture = new mongoose.Types.ObjectId(lectureId);

  const normalizedLectureId = lecture.toString();

  for (let attempt = 0; attempt < MAX_PROGRESS_UPDATE_ATTEMPTS; attempt += 1) {
    const before = await findLearningProgress(enrollmentId);
    const previousIds = before?.completedLectureIds ?? [];

    const alreadyCompleted = previousIds.some(
      (id) => id.toString() === normalizedLectureId,
    );

    // No state change is required.
    if (alreadyCompleted === completed) {
      return { before, after: before };
    }

    const nextIds = completed
      ? [...previousIds, lecture]
      : previousIds.filter((id) => id.toString() !== normalizedLectureId);

    if (nextIds.length > LEARNING_PROGRESS_LIMITS.MAX_COMPLETED_LECTURES) {
      return null;
    }

    // Lazily create progress for the first completion.
    if (!before) {
      try {
        const created = await LearningProgress.create({
          enrollment,
          completedLectureIds: nextIds,
        });

        return {
          before: null,
          after: created.toObject(),
        };
      } catch (error) {
        if (!isDuplicateProgressError(error)) {
          throw error;
        }

        // Another request created the document.
        // Read its latest state and retry.
        continue;
      }
    }

    // Update only if the previously read array
    // still matches the stored completion array.
    const after = await LearningProgress.findOneAndUpdate(
      {
        _id: before._id,
        enrollment,
        completedLectureIds: { $eq: previousIds },
      },
      { $set: { completedLectureIds: nextIds } },
      { returnDocument: "after", runValidators: true, sanitizeFilter: false },
    )
      .lean()
      .exec();

    if (after) {
      return { before, after };
    }
  }

  // Excessive concurrent modification.
  return null;
}
