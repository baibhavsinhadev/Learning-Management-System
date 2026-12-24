import mongoose from "#app/config/mongoose";

import { USER_MODEL_NAME } from "#app/modules/users/user.constants";
import { LECTURE_LIMITS } from "#app/modules/lectures/lecture.constants";

import {
  COURSE_COLLECTION,
  COURSE_CURRENCY,
  COURSE_LEVELS,
  COURSE_LEVEL_VALUES,
  COURSE_LIMITS,
  COURSE_MODEL_NAME,
  COURSE_STATUSES,
  COURSE_STATUS_VALUES,
} from "./course.constants.js";

import type { CourseMedia, ICourse, ICourseLecture } from "./course.types.js";

const { Schema, model } = mongoose;

const mediaSchema = new Schema<CourseMedia>(
  {
    publicId: {
      type: String,
      required: true,
      trim: true,
      maxlength: COURSE_LIMITS.MEDIA_PUBLIC_ID_MAX_LENGTH,
    },

    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: COURSE_LIMITS.MEDIA_URL_MAX_LENGTH,
      validate: {
        validator(value: string): boolean {
          try {
            return new URL(value).protocol === "https:";
          } catch {
            return false;
          }
        },
        message: "Media URL must be a valid HTTPS URL.",
      },
    },
  },
  {
    _id: false,
    strict: "throw",
  },
);

const lectureSchema = new Schema<ICourseLecture>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: LECTURE_LIMITS.TITLE_MIN_LENGTH,
      maxlength: LECTURE_LIMITS.TITLE_MAX_LENGTH,
    },

    video: {
      type: mediaSchema,
      required: true,
    },

    durationSeconds: {
      type: Number,
      required: true,
      min: LECTURE_LIMITS.DURATION_MIN_SECONDS,
      max: LECTURE_LIMITS.DURATION_MAX_SECONDS,
      validate: {
        validator: Number.isSafeInteger,
        message: "Lecture duration must be a whole number of seconds.",
      },
    },

    freePreview: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  {
    strict: "throw",
    versionKey: false,
  },
);

const courseSchema = new Schema<ICourse>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: COURSE_LIMITS.TITLE_MIN_LENGTH,
      maxlength: COURSE_LIMITS.TITLE_MAX_LENGTH,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: COURSE_LIMITS.DESCRIPTION_MIN_LENGTH,
      maxlength: COURSE_LIMITS.DESCRIPTION_MAX_LENGTH,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      minlength: COURSE_LIMITS.CATEGORY_MIN_LENGTH,
      maxlength: COURSE_LIMITS.CATEGORY_MAX_LENGTH,
    },

    level: {
      type: String,
      enum: COURSE_LEVEL_VALUES,
      default: COURSE_LEVELS.BEGINNER,
      required: true,
    },

    price: {
      type: Number,
      required: true,
      default: 0,
      min: COURSE_LIMITS.PRICE_MIN,
      max: COURSE_LIMITS.PRICE_MAX,
      validate: {
        validator: Number.isSafeInteger,
        message: "Course price must be an integer.",
      },
    },

    currency: {
      type: String,
      required: true,
      enum: [COURSE_CURRENCY],
      default: COURSE_CURRENCY,
    },

    thumbnail: {
      type: mediaSchema,
      default: null,
    },

    instructor: {
      type: Schema.Types.ObjectId,
      ref: USER_MODEL_NAME,
      required: true,
      immutable: true,
    },

    lectures: {
      type: [lectureSchema],
      default: [],
      validate: {
        validator(lectures: ICourseLecture[]): boolean {
          return lectures.length <= COURSE_LIMITS.MAX_LECTURES;
        },
        message: "Maximum lecture limit exceeded.",
      },
    },

    status: {
      type: String,
      enum: COURSE_STATUS_VALUES,
      default: COURSE_STATUSES.DRAFT,
      required: true,
    },

    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: COURSE_COLLECTION,

    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },

    versionKey: false,
    strict: "throw",
  },
);

// Validate publication requirements.
courseSchema.pre("validate", function () {
  if (this.status === COURSE_STATUSES.PUBLISHED) {
    if (!this.thumbnail) {
      this.invalidate("thumbnail", "Published courses require a thumbnail.");
    }

    if (this.lectures.length === 0) {
      this.invalidate(
        "lectures",
        "Published courses require at least one lecture.",
      );
    }

    if (!this.publishedAt) {
      this.invalidate(
        "publishedAt",
        "Published courses require a publication date.",
      );
    }
  }
});

// Instructor dashboard.
courseSchema.index(
  { instructor: 1, updated_at: -1, _id: -1 },
  { name: "courses_instructor_updated" },
);

// Public course catalog.
courseSchema.index(
  { status: 1, publishedAt: -1, _id: -1 },
  { name: "courses_status_published" },
);

// Category filtering.
courseSchema.index(
  { status: 1, category: 1, publishedAt: -1, _id: -1 },
  { name: "courses_status_category" },
);

// Difficulty filtering.
courseSchema.index(
  { status: 1, level: 1, publishedAt: -1, _id: -1 },
  { name: "courses_status_level" },
);

// Price filtering.
courseSchema.index(
  { status: 1, price: 1, _id: 1 },
  { name: "courses_status_price" },
);

// Title Sorting
courseSchema.index(
  { status: 1, title: 1, _id: 1 },
  { name: "courses_status_title" },
);

// Status filtering
courseSchema.index(
  { instructor: 1, status: 1, updated_at: -1, _id: -1 },
  { name: "courses_instructor_status_updated" },
);

export const Course = model<ICourse>(COURSE_MODEL_NAME, courseSchema);
