import type { PipelineStage } from "mongoose";
import { Types } from "mongoose";

import { USER_ROLES } from "#app/constants/roles.constants";

import {
  COURSE_COLLECTION,
  COURSE_STATUSES,
} from "#app/modules/courses/course.constants";

import { USER_COLLECTION } from "#app/modules/users/user.constants";

import type { EnrolledCourseListOptions } from "../enrollment.types.js";
import { ENROLLMENT_STATUSES } from "../enrollment.constants.js";

export function buildEnrolledCoursePipeline(
  options: EnrolledCourseListOptions,
): PipelineStage[] {
  const { studentId, skip, limit } = options;

  return [
    {
      $match: {
        student: new Types.ObjectId(studentId),
        status: ENROLLMENT_STATUSES.ACTIVE,
      },
    },

    { $sort: { enrolledAt: -1, _id: -1 } },

    {
      $lookup: {
        from: COURSE_COLLECTION,
        localField: "course",
        foreignField: "_id",

        pipeline: [
          { $match: { status: COURSE_STATUSES.PUBLISHED } },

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

              totalDurationSeconds: {
                $sum: { $ifNull: ["$lectures.durationSeconds", []] },
              },
            },
          },
        ],

        as: "courseDetails",
      },
    },

    { $unwind: "$courseDetails" },

    {
      $lookup: {
        from: USER_COLLECTION,
        localField: "courseDetails.instructor",
        foreignField: "_id",

        pipeline: [
          { $match: { role: USER_ROLES.INSTRUCTOR, isActive: true } },
          { $project: { _id: 0, name: 1 } },
        ],

        as: "instructorDetails",
      },
    },

    { $unwind: "$instructorDetails" },
    { $set: { "courseDetails.instructorName": "$instructorDetails.name" } },

    {
      $project: {
        _id: 0,

        enrollment: {
          _id: "$_id",
          student: "$student",
          course: "$course",
          status: "$status",
          source: "$source",
          amountPaid: "$amountPaid",
          currency: "$currency",
          enrolledAt: "$enrolledAt",
          revokedAt: "$revokedAt",
          created_at: "$created_at",
          updated_at: "$updated_at",
        },

        course: "$courseDetails",
      },
    },

    {
      $facet: {
        items: [{ $skip: skip }, { $limit: limit }],
        metadata: [{ $count: "total" }],
      },
    },

    {
      $project: {
        items: 1,
        total: { $ifNull: [{ $arrayElemAt: ["$metadata.total", 0] }, 0] },
      },
    },
  ];
}
