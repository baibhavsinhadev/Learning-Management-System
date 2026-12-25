import type { ClientSession } from "mongoose";
import { isObjectIdOrHexString } from "mongoose";

import mongoose from "#app/config/mongoose";

import { COURSE_STATUSES } from "#app/modules/courses/course.constants";
import { Course } from "#app/modules/courses/course.model";

import { LECTURE_LIMITS } from "./lecture.constants.js";

import type {
  AppendLectureOptions,
  LectureCurriculumSource,
  OwnedLectureOptions,
  UpdateOwnedLectureOptions,
  DeletedLectureSource,
  ReplaceOwnedLectureVideoOptions,
  ReorderOwnedCourseLecturesOptions,
  LecturePlaybackSource,
} from "./lecture.types.js";

export async function appendOwnedCourseLecture(
  options: AppendLectureOptions,
  session?: ClientSession,
): Promise<LectureCurriculumSource | null> {
  const { courseId, instructorId, lecture } = options;

  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId)
  ) {
    return null;
  }

  const limitPath = `lectures.${LECTURE_LIMITS.MAX_PER_COURSE - 1}`;
  return Course.findOneAndUpdate(
    {
      _id: courseId,
      instructor: instructorId,
      [limitPath]: mongoose.trusted({ $exists: false }),
    },

    { $push: { lectures: lecture } },
    { new: true, runValidators: true, ...(session ? { session } : {}) },
  )
    .select("_id lectures")
    .lean<LectureCurriculumSource>()
    .exec();
}

export async function updateOwnedCourseLecture(
  options: UpdateOwnedLectureOptions,
): Promise<LectureCurriculumSource | null> {
  const { courseId, instructorId, lectureId, input } = options;

  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId) ||
    !isObjectIdOrHexString(lectureId)
  ) {
    return null;
  }

  const updates: Record<string, string | boolean> = {};
  if (input.title !== undefined) {
    updates["lectures.$.title"] = input.title;
  }

  if (input.freePreview !== undefined) {
    updates["lectures.$.freePreview"] = input.freePreview;
  }

  if (Object.keys(updates).length === 0) {
    return null;
  }

  return Course.findOneAndUpdate(
    { _id: courseId, instructor: instructorId, "lectures._id": lectureId },
    { $set: updates },
    { new: true, runValidators: true },
  )
    .select("_id lectures")
    .lean<LectureCurriculumSource>()
    .exec();
}

export async function deleteOwnedCourseLecture(
  options: OwnedLectureOptions,
  session?: ClientSession,
): Promise<DeletedLectureSource | null> {
  const { courseId, instructorId, lectureId } = options;

  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId) ||
    !isObjectIdOrHexString(lectureId)
  ) {
    return null;
  }

  const lectureObjectId = new mongoose.Types.ObjectId(lectureId);

  const previousCourse = await Course.findOneAndUpdate(
    {
      _id: courseId,
      instructor: instructorId,
      status: COURSE_STATUSES.DRAFT,
      "lectures._id": lectureObjectId,
    },

    { $pull: { lectures: { _id: lectureObjectId } } },
    { new: false, runValidators: true, ...(session ? { session } : {}) },
  )
    .select("_id lectures")
    .lean<LectureCurriculumSource>()
    .exec();

  if (!previousCourse) return null;

  const removedLecture = previousCourse.lectures.find((lecture) =>
    lectureObjectId.equals(lecture._id),
  );

  if (!removedLecture) return null;

  return {
    removedLecture,

    curriculum: {
      _id: previousCourse._id,

      lectures: previousCourse.lectures.filter(
        (lecture) => !lectureObjectId.equals(lecture._id),
      ),
    },
  };
}

export async function replaceOwnedLectureVideo(
  options: ReplaceOwnedLectureVideoOptions,
  session?: ClientSession,
): Promise<LectureCurriculumSource | null> {
  const { courseId, instructorId, lectureId, expectedPublicId, media } =
    options;

  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId) ||
    !isObjectIdOrHexString(lectureId)
  ) {
    return null;
  }

  return Course.findOneAndUpdate(
    {
      _id: courseId,
      instructor: instructorId,

      lectures: mongoose.trusted({
        $elemMatch: { _id: lectureId, "video.publicId": expectedPublicId },
      }),
    },

    {
      $set: {
        "lectures.$.video": media.video,
        "lectures.$.durationSeconds": media.durationSeconds,
      },
    },
    { new: true, runValidators: true, ...(session ? { session } : {}) },
  )
    .select("_id lectures")
    .lean<LectureCurriculumSource>()
    .exec();
}

export async function reorderOwnedCourseLectures(
  options: ReorderOwnedCourseLecturesOptions,
): Promise<LectureCurriculumSource | null> {
  const { courseId, instructorId, expectedLectureIds, orderedLectureIds } =
    options;

  if (
    !isObjectIdOrHexString(courseId) ||
    !isObjectIdOrHexString(instructorId)
  ) {
    return null;
  }

  if (
    expectedLectureIds.length === 0 ||
    expectedLectureIds.length !== orderedLectureIds.length ||
    orderedLectureIds.length > LECTURE_LIMITS.MAX_PER_COURSE
  ) {
    return null;
  }

  if (
    !expectedLectureIds.every((id) => isObjectIdOrHexString(id)) ||
    !orderedLectureIds.every((id) => isObjectIdOrHexString(id))
  ) {
    return null;
  }

  const expectedIds = expectedLectureIds.map(
    (id) => new mongoose.Types.ObjectId(id),
  );

  const orderedIds = orderedLectureIds.map(
    (id) => new mongoose.Types.ObjectId(id),
  );

  const expectedSet = new Set(expectedIds.map((id) => id.toHexString()));
  const orderedSet = new Set(orderedIds.map((id) => id.toHexString()));

  if (
    expectedSet.size !== expectedIds.length ||
    orderedSet.size !== orderedIds.length ||
    orderedIds.some((id) => !expectedSet.has(id.toHexString()))
  ) {
    return null;
  }

  // Match every lecture ID at its expected array position.
  const expectedOrderFilter = Object.fromEntries(
    expectedIds.map((id, index) => [`lectures.${index}._id`, id]),
  );

  return Course.findOneAndUpdate(
    {
      _id: courseId,
      instructor: instructorId,

      // Ensure no lectures have been added or removed.
      lectures: mongoose.trusted({ $size: expectedIds.length }),

      // Ensure the curriculum order has not changed.
      ...expectedOrderFilter,
    },
    [
      {
        $set: {
          lectures: {
            $map: {
              input: { $literal: orderedIds },
              as: "lectureId",
              in: {
                $arrayElemAt: [
                  {
                    $filter: {
                      input: "$lectures",
                      as: "lecture",
                      cond: { $eq: ["$$lecture._id", "$$lectureId"] },
                    },
                  },
                  0,
                ],
              },
            },
          },
        },
      },
    ],
    { new: true, updatePipeline: true },
  )
    .select("_id lectures")
    .lean<LectureCurriculumSource>()
    .exec();
}

export async function findLecturePlaybackSource(
  courseId: string,
  lectureId: string,
): Promise<LecturePlaybackSource | null> {
  if (!isObjectIdOrHexString(courseId) || !isObjectIdOrHexString(lectureId)) {
    return null;
  }

  return Course.findOne({
    _id: courseId,
    "lectures._id": lectureId,
  })
    .select("_id instructor status lectures.$")
    .read("primary")
    .lean<LecturePlaybackSource>()
    .exec();
}
