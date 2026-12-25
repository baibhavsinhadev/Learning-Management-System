import mongoose from "#app/config/mongoose";

import { USER_MODEL_NAME } from "#app/modules/users/user.constants";

import {
  COURSE_MODEL_NAME,
  COURSE_CURRENCY,
} from "#app/modules/courses/course.constants";

import {
  ENROLLMENT_COLLECTION,
  ENROLLMENT_MODEL_NAME,
  ENROLLMENT_STATUSES,
  ENROLLMENT_STATUS_VALUES,
  ENROLLMENT_SOURCES,
  ENROLLMENT_SOURCE_VALUES,
} from "./enrollment.constants.js";

import type { IEnrollment } from "./enrollment.types.js";

const { Schema, model } = mongoose;

const enrollmentSchema = new Schema<IEnrollment>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: USER_MODEL_NAME,
      required: true,
      immutable: true,
    },

    course: {
      type: Schema.Types.ObjectId,
      ref: COURSE_MODEL_NAME,
      required: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: ENROLLMENT_STATUS_VALUES,
      default: ENROLLMENT_STATUSES.ACTIVE,
      required: true,
    },

    source: {
      type: String,
      enum: ENROLLMENT_SOURCE_VALUES,
      required: true,
      immutable: true,
    },

    amountPaid: {
      type: Number,
      required: true,
      immutable: true,
      min: 0,
      max: Number.MAX_SAFE_INTEGER,

      validate: {
        validator: Number.isSafeInteger,
        message:
          "Enrollment amount must be an integer in minor currency units.",
      },
    },

    currency: {
      type: String,
      enum: [COURSE_CURRENCY],
      default: COURSE_CURRENCY,
      required: true,
      immutable: true,
    },

    enrolledAt: {
      type: Date,
      default: Date.now,
      required: true,
      immutable: true,
    },

    revokedAt: { type: Date, default: null },
  },
  {
    collection: ENROLLMENT_COLLECTION,
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
    strict: "throw",
  },
);

enrollmentSchema.pre("validate", function () {
  if (this.source === ENROLLMENT_SOURCES.FREE && this.amountPaid !== 0) {
    this.invalidate("amountPaid", "Free enrollments must have a zero amount.");
  }

  if (this.source === ENROLLMENT_SOURCES.STRIPE && this.amountPaid <= 0) {
    this.invalidate(
      "amountPaid",
      "Paid enrollments must have a positive amount.",
    );
  }

  if (this.status === ENROLLMENT_STATUSES.ACTIVE && this.revokedAt !== null) {
    this.invalidate(
      "revokedAt",
      "Active enrollments cannot have a revocation date.",
    );
  }

  if (this.status === ENROLLMENT_STATUSES.REVOKED && !this.revokedAt) {
    this.invalidate(
      "revokedAt",
      "Revoked enrollments require a revocation date.",
    );
  }

  if (this.revokedAt && this.revokedAt < this.enrolledAt) {
    this.invalidate("revokedAt", "Revocation cannot precede enrollment.");
  }
});

// Prevent duplicate student-course enrollments.
enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true, name: "enrollments_student_course_unique" },
);

// Student's My Learning page.
enrollmentSchema.index(
  { student: 1, status: 1, enrolledAt: -1, _id: -1 },
  { name: "enrollments_student_status_recent" },
);

// Instructor enrollment statistics.
enrollmentSchema.index(
  { course: 1, status: 1, enrolledAt: -1, _id: -1 },
  { name: "enrollments_course_status_recent" },
);

export const Enrollment = model<IEnrollment>(
  ENROLLMENT_MODEL_NAME,
  enrollmentSchema,
);
