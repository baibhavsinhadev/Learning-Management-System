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
