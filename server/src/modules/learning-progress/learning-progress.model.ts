import mongoose from "#app/config/mongoose";

import { ENROLLMENT_MODEL_NAME } from "#app/modules/enrollments/enrollment.constants";

import {
  LEARNING_PROGRESS_MODEL_NAME,
  LEARNING_PROGRESS_COLLECTION,
  LEARNING_PROGRESS_LIMITS,
} from "./learning-progress.constants.js";

import type { ILearningProgress } from "./learning-progress.types.js";

const { Schema } = mongoose;

const learningProgressSchema = new Schema<ILearningProgress>(
  {
    enrollment: {
      type: Schema.Types.ObjectId,
      ref: ENROLLMENT_MODEL_NAME,
      required: true,
      immutable: true,
    },

    completedLectureIds: {
      type: [Schema.Types.ObjectId],
      required: true,
      default: [],

      validate: [
        {
          validator: (lectureIds: mongoose.Types.ObjectId[]) =>
            lectureIds.length <=
            LEARNING_PROGRESS_LIMITS.MAX_COMPLETED_LECTURES,

          message: "Completed lecture limit exceeded.",
        },
        {
          validator: (lectureIds: mongoose.Types.ObjectId[]) => {
            const uniqueIds = new Set(lectureIds.map((id) => id.toString()));
            return uniqueIds.size === lectureIds.length;
          },

          message: "Completed lectures cannot contain duplicate IDs.",
        },
      ],
    },
  },
  {
    collection: LEARNING_PROGRESS_COLLECTION,
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
    strict: "throw",
  },
);

learningProgressSchema.index(
  { enrollment: 1 },
  { unique: true, name: "learning_progress_enrollment_unique" },
);

const LearningProgress = mongoose.model<ILearningProgress>(
  LEARNING_PROGRESS_MODEL_NAME,
  learningProgressSchema,
);

export default LearningProgress;
