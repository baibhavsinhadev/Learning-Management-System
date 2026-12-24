import { isObjectIdOrHexString } from "mongoose";

import { COURSE_STATUSES } from "./course.constants.js";
import { Course } from "./course.model.js";

import type {
  CourseDocument,
  CourseSummarySource,
  CreateCourseInput,
} from "./course.types.js";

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
    instructor: input.instructor,
    thumbnail: input.thumbnail ?? null,
    status: COURSE_STATUSES.DRAFT,
  });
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
