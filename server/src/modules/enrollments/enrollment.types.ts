import type { Types } from "mongoose";

import type { COURSE_CURRENCY } from "#app/modules/courses/course.constants";

import type {
  ENROLLMENT_STATUS_VALUES,
  ENROLLMENT_SOURCE_VALUES,
} from "./enrollment.constants.js";

export type EnrollmentStatus = (typeof ENROLLMENT_STATUS_VALUES)[number];
export type EnrollmentSource = (typeof ENROLLMENT_SOURCE_VALUES)[number];
export type EnrollmentCurrency = typeof COURSE_CURRENCY;

export interface IEnrollment {
  _id: Types.ObjectId;
  student: Types.ObjectId;
  course: Types.ObjectId;
  status: EnrollmentStatus;
  source: EnrollmentSource;
  amountPaid: number;
  currency: EnrollmentCurrency;
  enrolledAt: Date;
  revokedAt: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateFreeEnrollmentInput {
  studentId: string;
  courseId: string;
}

export interface EnrollmentDTO {
  _id: string;
  student: string;
  course: string;
  status: EnrollmentStatus;
  source: EnrollmentSource;
  amountPaid: number;
  currency: EnrollmentCurrency;
  enrolledAt: string;
  revokedAt: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnrollmentResult {
  enrollment: EnrollmentDTO;
  created: boolean;
}

export interface EnrollmentStatusDTO {
  courseId: string;
  isEnrolled: boolean;
  enrollment: EnrollmentDTO | null;
}
