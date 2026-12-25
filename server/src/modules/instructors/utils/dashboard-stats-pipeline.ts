import { Types } from "mongoose";
import type { PipelineStage } from "mongoose";

import { COURSE_STATUSES } from "#app/modules/courses/course.constants";

import {
  ENROLLMENT_COLLECTION,
  ENROLLMENT_STATUSES,
} from "#app/modules/enrollments/enrollment.constants";

import { LEARNING_PROGRESS_COLLECTION } from "#app/modules/learning-progress/learning-progress.constants";

export function buildInstructorCourseStatsPipeline(
  instructorId: string,
): PipelineStage[] {
  return [
    { $match: { instructor: new Types.ObjectId(instructorId) } },

    {
      $group: {
        _id: null,
        totalCourses: { $sum: 1 },

        publishedCourses: {
          $sum: {
            $cond: [{ $eq: ["$status", COURSE_STATUSES.PUBLISHED] }, 1, 0],
          },
        },

        draftCourses: {
          $sum: { $cond: [{ $eq: ["$status", COURSE_STATUSES.DRAFT] }, 1, 0] },
        },

        totalLectures: { $sum: { $size: { $ifNull: ["$lectures", []] } } },

        totalDurationSeconds: {
          $sum: { $sum: { $ifNull: ["$lectures.durationSeconds", []] } },
        },
      },
    },

    { $project: { _id: 0 } },
  ];
}

export function buildInstructorEnrollmentStatsPipeline(
  instructorId: string,
): PipelineStage[] {
  return [
    // Only courses belonging to this instructor.
    { $match: { instructor: new Types.ObjectId(instructorId) } },

    // Retain only the fields required for analytics.
    { $project: { status: 1, lectureIds: { $ifNull: ["$lectures._id", []] } } },

    // Retrieve enrollments for owned courses.
    {
      $lookup: {
        from: ENROLLMENT_COLLECTION,
        localField: "_id",
        foreignField: "course",
        as: "enrollment",
      },
    },

    { $unwind: "$enrollment" },

    // Retrieve progress for each enrollment.
    {
      $lookup: {
        from: LEARNING_PROGRESS_COLLECTION,
        localField: "enrollment._id",
        foreignField: "enrollment",
        pipeline: [{ $project: { _id: 0, completedLectureIds: 1 } }],
        as: "learningProgress",
      },
    },

    // Normalize curriculum and completion IDs.
    {
      $set: {
        currentLectureIds: { $setUnion: ["$lectureIds", []] },

        completedLectureIds: {
          $ifNull: [
            { $arrayElemAt: ["$learningProgress.completedLectureIds", 0] },
            [],
          ],
        },

        isActiveEnrollment: {
          $and: [
            { $eq: ["$status", COURSE_STATUSES.PUBLISHED] },
            { $eq: ["$enrollment.status", ENROLLMENT_STATUSES.ACTIVE] },
          ],
        },
      },
    },

    // Match the completion rules from Tasks 46–47.
    {
      $set: {
        isCompletedEnrollment: {
          $and: [
            "$isActiveEnrollment",
            { $gt: [{ $size: "$currentLectureIds" }, 0] },
            { $setIsSubset: ["$currentLectureIds", "$completedLectureIds"] },
          ],
        },
      },
    },

    // Group by student to prevent duplicate
    // student counts across multiple courses.
    {
      $group: {
        _id: "$enrollment.student",

        isActiveStudent: {
          $max: { $cond: ["$isActiveEnrollment", 1, 0] },
        },

        totalEnrollments: {
          $sum: { $cond: ["$isActiveEnrollment", 1, 0] },
        },

        completedEnrollments: {
          $sum: { $cond: ["$isCompletedEnrollment", 1, 0] },
        },

        recordedRevenue: { $sum: { $ifNull: ["$enrollment.amountPaid", 0] } },
      },
    },

    // Aggregate the final instructor statistics.
    {
      $group: {
        _id: null,
        totalStudents: { $sum: "$isActiveStudent" },
        totalEnrollments: { $sum: "$totalEnrollments" },
        completedEnrollments: { $sum: "$completedEnrollments" },
        recordedRevenue: { $sum: "$recordedRevenue" },
      },
    },

    { $project: { _id: 0 } },
  ];
}
