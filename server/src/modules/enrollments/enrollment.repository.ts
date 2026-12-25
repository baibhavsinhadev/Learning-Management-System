import mongoose from "#app/config/mongoose";

import { COURSE_CURRENCY } from "#app/modules/courses/course.constants";

import {
  ENROLLMENT_STATUSES,
  ENROLLMENT_SOURCES,
} from "./enrollment.constants.js";

import { Enrollment } from "./enrollment.model.js";

import { buildEnrolledCoursePipeline } from "./utils/enrolled-course-pipeline.js";

import type {
  CreateFreeEnrollmentInput,
  IEnrollment,
  EnrolledCourseListOptions,
  EnrolledCourseListResult,
} from "./enrollment.types.js";

const { isObjectIdOrHexString } = mongoose;

export async function findEnrollment(
  studentId: string,
  courseId: string,
): Promise<IEnrollment | null> {
  if (!isObjectIdOrHexString(studentId) || !isObjectIdOrHexString(courseId)) {
    return null;
  }

  return Enrollment.findOne({ student: studentId, course: courseId })
    .read("primary")
    .lean<IEnrollment>()
    .exec();
}

export async function findActiveEnrollment(
  studentId: string,
  courseId: string,
): Promise<IEnrollment | null> {
  if (!isObjectIdOrHexString(studentId) || !isObjectIdOrHexString(courseId)) {
    return null;
  }

  return Enrollment.findOne({
    student: studentId,
    course: courseId,
    status: ENROLLMENT_STATUSES.ACTIVE,
  })
    .read("primary")
    .lean<IEnrollment>()
    .exec();
}

export async function hasActiveEnrollment(
  studentId: string,
  courseId: string,
): Promise<boolean> {
  if (!isObjectIdOrHexString(studentId) || !isObjectIdOrHexString(courseId)) {
    return false;
  }

  const enrollment = await Enrollment.exists({
    student: studentId,
    course: courseId,
    status: ENROLLMENT_STATUSES.ACTIVE,
  })
    .read("primary")
    .exec();

  return enrollment !== null;
}

export async function createFreeEnrollment(
  input: CreateFreeEnrollmentInput,
): Promise<IEnrollment> {
  const enrollment = await Enrollment.create({
    student: input.studentId,
    course: input.courseId,

    status: ENROLLMENT_STATUSES.ACTIVE,
    source: ENROLLMENT_SOURCES.FREE,

    amountPaid: 0,
    currency: COURSE_CURRENCY,

    enrolledAt: new Date(),
    revokedAt: null,
  });

  return enrollment.toObject();
}

export async function countActiveCourseEnrollments(
  courseId: string,
): Promise<number> {
  if (!isObjectIdOrHexString(courseId)) return 0;

  return Enrollment.countDocuments({
    course: courseId,
    status: ENROLLMENT_STATUSES.ACTIVE,
  }).exec();
}

export async function countActiveStudentEnrollments(
  studentId: string,
): Promise<number> {
  if (!isObjectIdOrHexString(studentId)) return 0;

  return Enrollment.countDocuments({
    student: studentId,
    status: ENROLLMENT_STATUSES.ACTIVE,
  }).exec();
}

export async function findEnrolledCourses(
  options: EnrolledCourseListOptions,
): Promise<EnrolledCourseListResult> {
  if (!isObjectIdOrHexString(options.studentId)) {
    return { items: [], total: 0 };
  }

  const pipeline = buildEnrolledCoursePipeline(options);

  const [result] = await Enrollment.aggregate<EnrolledCourseListResult>(
    pipeline,
  )
    .read("primary")
    .exec();

  return (
    result ?? {
      items: [],
      total: 0,
    }
  );
}
