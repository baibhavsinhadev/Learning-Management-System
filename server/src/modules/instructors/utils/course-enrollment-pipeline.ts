import { Types } from "mongoose";
import type { PipelineStage } from "mongoose";

import { USER_COLLECTION } from "#app/modules/users/user.constants";

import { ENROLLMENT_STATUSES } from "#app/modules/enrollments/enrollment.constants";

import { LEARNING_PROGRESS_COLLECTION } from "#app/modules/learning-progress/learning-progress.constants";

import type { CourseStudentsOptions } from "../instructor.types.js";

function buildProgressLookup(): PipelineStage.FacetPipelineStage[] {
  return [
    {
      $lookup: {
        from: LEARNING_PROGRESS_COLLECTION,
        localField: "_id",
        foreignField: "enrollment",
        pipeline: [{ $project: { _id: 0, completedLectureIds: 1 } }],
        as: "learningProgress",
      },
    },

    {
      $set: {
        completedLectureIds: {
          $ifNull: [
            { $arrayElemAt: ["$learningProgress.completedLectureIds", 0] },
            [],
          ],
        },
      },
    },

    { $unset: "learningProgress" },
  ];
}

export function buildCourseEnrollmentStatsPipeline(
  courseId: string,
  lectureIds: Types.ObjectId[],
): PipelineStage[] {
  return [
    { $match: { course: new Types.ObjectId(courseId) } },

    ...buildProgressLookup(),

    {
      $set: {
        currentLectureIds: { $setUnion: [{ $literal: lectureIds }, []] },
        isActive: { $eq: ["$status", ENROLLMENT_STATUSES.ACTIVE] },
      },
    },

    {
      $set: {
        totalLectures: { $size: "$currentLectureIds" },

        completedCount: {
          $size: {
            $setIntersection: ["$currentLectureIds", "$completedLectureIds"],
          },
        },
      },
    },

    {
      $set: {
        isCompleted: {
          $and: [
            { $gt: ["$totalLectures", 0] },
            { $eq: ["$completedCount", "$totalLectures"] },
          ],
        },

        progressPercentage: {
          $cond: [
            { $gt: ["$totalLectures", 0] },

            {
              $multiply: [
                { $divide: ["$completedCount", "$totalLectures"] },
                100,
              ],
            },

            0,
          ],
        },
      },
    },

    {
      $group: {
        _id: null,
        totalEnrollments: { $sum: 1 },
        activeEnrollments: { $sum: { $cond: ["$isActive", 1, 0] } },

        revokedEnrollments: {
          $sum: {
            $cond: [{ $eq: ["$status", ENROLLMENT_STATUSES.REVOKED] }, 1, 0],
          },
        },

        notStartedEnrollments: {
          $sum: {
            $cond: [
              { $and: ["$isActive", { $eq: ["$completedCount", 0] }] },
              1,
              0,
            ],
          },
        },

        inProgressEnrollments: {
          $sum: {
            $cond: [
              {
                $and: [
                  "$isActive",
                  { $gt: ["$completedCount", 0] },
                  { $not: ["$isCompleted"] },
                ],
              },
              1,
              0,
            ],
          },
        },

        completedEnrollments: {
          $sum: { $cond: [{ $and: ["$isActive", "$isCompleted"] }, 1, 0] },
        },

        averageProgress: {
          $avg: { $cond: ["$isActive", "$progressPercentage", null] },
        },

        recordedRevenue: { $sum: "$amountPaid" },
      },
    },

    {
      $project: {
        _id: 0,
        totalEnrollments: 1,
        activeEnrollments: 1,
        revokedEnrollments: 1,
        notStartedEnrollments: 1,
        inProgressEnrollments: 1,
        completedEnrollments: 1,
        recordedRevenue: 1,
        averageProgress: { $ifNull: ["$averageProgress", 0] },
      },
    },
  ];
}

export function buildCourseStudentsPipeline(
  options: CourseStudentsOptions,
): PipelineStage[] {
  const { courseId, status, skip, limit } = options;

  const match: PipelineStage.Match["$match"] = {
    course: new Types.ObjectId(courseId),
  };

  if (status !== "all") {
    match.status = status;
  }

  return [
    { $match: match },
    { $sort: { enrolledAt: -1, _id: -1 } },

    {
      $facet: {
        items: [
          { $skip: skip },
          { $limit: limit },

          {
            $lookup: {
              from: USER_COLLECTION,
              localField: "student",
              foreignField: "_id",
              pipeline: [{ $project: { _id: 0, name: 1 } }],
              as: "studentDetails",
            },
          },

          ...buildProgressLookup(),

          {
            $project: {
              _id: 1,
              studentId: "$student",

              studentName: {
                $ifNull: [{ $arrayElemAt: ["$studentDetails.name", 0] }, null],
              },

              status: 1,
              enrolledAt: 1,
              revokedAt: 1,
              completedLectureIds: 1,
            },
          } as PipelineStage.Project,
        ],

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

export function buildMonthlyEnrollmentPipeline(
  courseId: string,
  startDate: Date,
  endDate: Date,
): PipelineStage[] {
  return [
    {
      $match: {
        course: new Types.ObjectId(courseId),
        enrolledAt: { $gte: startDate, $lt: endDate },
      },
    },

    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m",
            date: "$enrolledAt",
            timezone: "UTC",
          },
        },

        enrollments: { $sum: 1 },
      },
    },

    { $project: { _id: 0, month: "$_id", enrollments: 1 } },
    { $sort: { month: 1 } },
  ];
}
