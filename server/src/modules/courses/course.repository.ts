import type { PipelineStage, QueryFilter, ClientSession } from "mongoose";
import { isObjectIdOrHexString, Types } from "mongoose";

import { USER_ROLES } from "#app/constants/roles.constants";

import {
  COURSE_STATUSES,
  COURSE_CURRENCY,
  COURSE_PUBLIC_LECTURE_FIELDS,
} from "./course.constants.js";

import { Course } from "./course.model.js";

import type { IUser } from "#app/modules/users/user.types";
import { User } from "#app/modules/users/user.model";

import mongoose from "#app/config/mongoose";

import type {
  CourseDetailSource,
  CourseDocument,
  CourseSummarySource,
  CreateCourseInput,
  CourseCatalogOptions,
  CourseCatalogResult,
  InstructorCourseListOptions,
  InstructorCourseListResult,
  InstructorCourseListSource,
  CourseCatalogSource,
  UpdateCourseBody,
  CourseCategoryDTO,
  CourseCategoriesDTO,
  ICourse,
  UpdateCourseThumbnailOptions,
} from "./course.types.js";

import {
  getCourseCatalogMatch,
  getCourseSearchStages,
  getCourseSort,
  getPublicInstructorStages,
} from "#app/helpers/courses";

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

export async function findPublishedCourses(
  options: CourseCatalogOptions,
): Promise<CourseCatalogResult> {
  const { skip, limit, search, sort } = options;

  const pipeline: PipelineStage[] = [
    { $match: getCourseCatalogMatch(options) },
    { $sort: getCourseSort(sort) },

    ...getPublicInstructorStages(),
    ...getCourseSearchStages(search),

    {
      $facet: {
        courses: [
          { $skip: skip },
          { $limit: limit },
          {
            $project: {
              _id: 1,
              title: 1,
              description: 1,
              category: 1,
              level: 1,
              price: 1,
              currency: 1,
              thumbnail: 1,
              instructor: 1,
              status: 1,
              publishedAt: 1,
              created_at: 1,
              updated_at: 1,
              instructorName: "$instructorDetails.name",
              lectureCount: { $size: { $ifNull: ["$lectures", []] } },
              totalDurationSeconds: { $sum: "$lectures.durationSeconds" },
            },
          },
        ],

        metadata: [{ $count: "total" }],
      },
    },
  ];

  const [result] = await Course.aggregate<{
    courses: CourseCatalogSource[];
    metadata: Array<{ total: number }>;
  }>(pipeline).exec();

  return {
    courses: result?.courses ?? [],
    total: result?.metadata[0]?.total ?? 0,
  };
}

export async function findPublishedCourseCategories(): Promise<CourseCategoriesDTO> {
  const pipeline: PipelineStage[] = [
    { $match: { status: COURSE_STATUSES.PUBLISHED } },
    ...getPublicInstructorStages(),

    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, category: "$_id", count: 1 } },
  ];

  const categories = await Course.aggregate<CourseCategoryDTO>(pipeline).exec();
  const total = categories.reduce((sum, category) => sum + category.count, 0);

  return { categories, total };
}

export async function findInstructorCourses(
  options: InstructorCourseListOptions,
): Promise<InstructorCourseListResult> {
  const { instructorId, skip, limit, status } = options;

  if (!isObjectIdOrHexString(instructorId)) {
    return { courses: [], total: 0 };
  }

  const match: PipelineStage.Match["$match"] = {
    instructor: new Types.ObjectId(instructorId),
  };

  if (status !== undefined) {
    match.status = status;
  }

  const pipeline: PipelineStage[] = [
    { $match: match },
    { $sort: { updated_at: -1, _id: -1 } },

    {
      $facet: {
        courses: [
          { $skip: skip },
          { $limit: limit },

          {
            $project: {
              _id: 1,
              title: 1,
              description: 1,
              category: 1,
              level: 1,
              price: 1,
              currency: 1,
              thumbnail: 1,
              instructor: 1,
              status: 1,
              publishedAt: 1,
              created_at: 1,
              updated_at: 1,
              lectureCount: { $size: { $ifNull: ["$lectures", []] } },
              totalDurationSeconds: { $sum: "$lectures.durationSeconds" },
            },
          },
        ],

        metadata: [{ $count: "total" }],
      },
    },
  ];

  const [result] = await Course.aggregate<{
    courses: InstructorCourseListSource[];
    metadata: Array<{ total: number }>;
  }>(pipeline).exec();

  return {
    courses: result?.courses ?? [],
    total: result?.metadata[0]?.total ?? 0,
  };
}

export async function updateOwnedCourseThumbnail(
  options: UpdateCourseThumbnailOptions,
  session?: ClientSession,
): Promise<CourseSummarySource | null> {
  const { courseId, instructorId, expectedPublicId, thumbnail } = options;

  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId)
  ) {
    return null;
  }

  const filter: QueryFilter<ICourse> = {
    _id: courseId,
    instructor: instructorId,
  };

  if (expectedPublicId === null) {
    filter.thumbnail = null;
  } else {
    filter["thumbnail.publicId"] = expectedPublicId;
  }

  if (thumbnail === null) {
    filter.status = COURSE_STATUSES.DRAFT;
  }

  return Course.findOneAndUpdate(
    filter,
    { $set: { thumbnail } },
    { new: true, runValidators: true, ...(session ? { session } : {}) },
  )
    .select(COURSE_SUMMARY_FIELDS)
    .lean<CourseSummarySource>()
    .exec();
}

export async function isCourseMediaReferenced(
  publicId: string,
): Promise<boolean> {
  const reference = await Course.exists({
    $or: [
      { "thumbnail.publicId": publicId },
      { "lectures.video.publicId": publicId },
    ],
  })
    .read("primary")
    .exec();

  return reference !== null;
}

export async function publishOwnedCourse(
  courseId: string,
  instructorId: string,
): Promise<CourseSummarySource | null> {
  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId)
  ) {
    return null;
  }

  return Course.findOneAndUpdate(
    {
      _id: courseId,
      instructor: instructorId,
      status: COURSE_STATUSES.DRAFT,

      "thumbnail.publicId": mongoose.trusted({ $exists: true, $ne: "" }),
      "thumbnail.url": mongoose.trusted({ $exists: true, $ne: "" }),
      "lectures.0": mongoose.trusted({ $exists: true }),

      lectures: mongoose.trusted({
        $not: {
          $elemMatch: {
            $or: [
              { "video.publicId": null },
              { "video.publicId": "" },
              { "video.url": null },
              { "video.url": "" },

              { durationSeconds: null },
              { durationSeconds: { $lte: 0 } },
            ],
          },
        },
      }),
    },
    { $set: { status: COURSE_STATUSES.PUBLISHED, publishedAt: new Date() } },
    { new: true, runValidators: true },
  )
    .select(COURSE_SUMMARY_FIELDS)
    .lean<CourseSummarySource>()
    .exec();
}
