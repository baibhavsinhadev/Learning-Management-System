import { isObjectIdOrHexString } from "mongoose";

import { USER_ROLES } from "#app/constants/roles.constants";

import {
  COURSE_STATUSES,
  COURSE_CURRENCY,
  COURSE_PUBLIC_LECTURE_FIELDS,
} from "./course.constants.js";

import { Course } from "./course.model.js";

import mongoose from "#app/config/mongoose";

import type {
  CourseDetailSource,
  CourseDocument,
  CourseSummarySource,
  CreateCourseInput,
  UpdateCourseBody,
} from "./course.types.js";

import type { IUser } from "#app/modules/users/user.types";

import { User } from "../users/user.model.js";

const COURSE_SUMMARY_FIELDS = [
  "_id",
  "title",
  "description",
  "category",
  "level",
  "price",
  "currency",
  "thumbnail",
  "instructor",
  "status",
  "publishedAt",
  "created_at",
  "updated_at",
].join(" ");

export async function createCourse(
  input: CreateCourseInput,
): Promise<CourseDocument> {
  if (!isObjectIdOrHexString(input.instructor)) {
    throw new Error("Invalid instructor identifier.");
  }

  return Course.create({
    title: input.title,
    description: input.description,
    category: input.category,
    level: input.level,
    price: input.price,
    currency: COURSE_CURRENCY,
    instructor: input.instructor,
    thumbnail: input.thumbnail ?? null,
    status: COURSE_STATUSES.DRAFT,
  });
}

export async function updateCourse(
  course: CourseDocument,
  input: UpdateCourseBody,
): Promise<CourseDocument> {
  if (input.title !== undefined) course.title = input.title;
  if (input.description !== undefined) course.description = input.description;
  if (input.category !== undefined) course.category = input.category;
  if (input.level !== undefined) course.level = input.level;
  if (input.price !== undefined) course.price = input.price;

  return course.save();
}

export async function deleteOwnedDraftCourse(
  courseId: string,
  instructorId: string,
): Promise<boolean> {
  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId)
  ) {
    return false;
  }

  const result = await Course.deleteOne({
    _id: courseId,
    instructor: instructorId,
    status: COURSE_STATUSES.DRAFT,
    thumbnail: null,
    "lectures.0": mongoose.trusted({ $exists: false }),
  }).exec();

  return result.deletedCount === 1;
}

export async function findCourseById(
  courseId: string,
): Promise<CourseSummarySource | null> {
  if (!isObjectIdOrHexString(courseId)) return null;

  return Course.findById(courseId)
    .select(COURSE_SUMMARY_FIELDS)
    .lean<CourseSummarySource>()
    .exec();
}

export async function findPublishedCourseById(
  courseId: string,
): Promise<CourseSummarySource | null> {
  if (!isObjectIdOrHexString(courseId)) {
    return null;
  }

  return Course.findOne({
    _id: courseId,
    status: COURSE_STATUSES.PUBLISHED,
  })
    .select(COURSE_SUMMARY_FIELDS)
    .lean<CourseSummarySource>()
    .exec();
}

export async function findOwnedCourse(
  courseId: string,
  instructorId: string,
): Promise<CourseDocument | null> {
  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId)
  ) {
    return null;
  }

  return Course.findOne({
    _id: courseId,
    instructor: instructorId,
  }).exec();
}

export async function courseExistsById(courseId: string): Promise<boolean> {
  if (!isObjectIdOrHexString(courseId)) return false;

  const course = await Course.exists({ _id: courseId });
  return course !== null;
}

export async function findPublicInstructorById(instructorId: string) {
  if (!isObjectIdOrHexString(instructorId)) return null;

  return User.findOne({
    _id: instructorId,
    role: USER_ROLES.INSTRUCTOR,
    isActive: true,
  })
    .select("_id name")
    .lean<Pick<IUser, "_id" | "name">>()
    .exec();
}

export async function findPublishedCourseDetailsById(
  courseId: string,
): Promise<CourseDetailSource | null> {
  if (!isObjectIdOrHexString(courseId)) return null;

  return Course.findOne({ _id: courseId, status: COURSE_STATUSES.PUBLISHED })
    .select(`${COURSE_SUMMARY_FIELDS} ${COURSE_PUBLIC_LECTURE_FIELDS}`)
    .lean<CourseDetailSource>()
    .exec();
}
