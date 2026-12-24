import { isObjectIdOrHexString } from "mongoose";

import mongoose from "#app/config/mongoose";

import { Course } from "#app/modules/courses/course.model";

import { LECTURE_LIMITS } from "./lecture.constants.js";

import type {
  AppendLectureOptions,
  LectureCurriculumSource,
} from "./lecture.types.js";

export async function appendOwnedCourseLecture(
  options: AppendLectureOptions,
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
    { new: true, runValidators: true },
  )
    .select("_id lectures")
    .lean<LectureCurriculumSource>()
    .exec();
}
