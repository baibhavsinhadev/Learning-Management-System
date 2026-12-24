import type { PipelineStage } from "mongoose";

import { USER_ROLES } from "#app/constants/roles.constants";
import { USER_COLLECTION } from "#app/modules/users/user.constants";

import { escapeRegex } from "#app/utils/escape-regex";

import type {
  CourseCatalogOptions,
  CourseQuery,
} from "#app/modules/courses/course.types";

import {
  COURSE_SORT_OPTIONS,
  COURSE_STATUSES,
} from "#app/modules/courses/course.constants";

export function getPublicInstructorStages(): PipelineStage[] {
  return [
    {
      $lookup: {
        from: USER_COLLECTION,
        localField: "instructor",
        foreignField: "_id",

        pipeline: [
          {
            $match: {
              role: USER_ROLES.INSTRUCTOR,
              isActive: true,
            },
          },
          {
            $project: {
              _id: 0,
              name: 1,
            },
          },
        ],

        as: "instructorDetails",
      },
    },
    {
      $unwind: "$instructorDetails",
    },
  ];
}

export function getCourseSort(
  sort: CourseQuery["sort"],
): PipelineStage.Sort["$sort"] {
  switch (sort) {
    case COURSE_SORT_OPTIONS.OLDEST:
      return {
        publishedAt: 1,
        _id: 1,
      };

    case COURSE_SORT_OPTIONS.PRICE_ASC:
      return {
        price: 1,
        _id: 1,
      };

    case COURSE_SORT_OPTIONS.PRICE_DESC:
      return {
        price: -1,
        _id: -1,
      };

    case COURSE_SORT_OPTIONS.TITLE_ASC:
      return {
        title: 1,
        _id: 1,
      };

    case COURSE_SORT_OPTIONS.NEWEST:
    default:
      return {
        publishedAt: -1,
        _id: -1,
      };
  }
}

export function getCourseCatalogMatch(
  options: CourseCatalogOptions,
): PipelineStage.Match["$match"] {
  const match: PipelineStage.Match["$match"] = {
    status: COURSE_STATUSES.PUBLISHED,
  };

  if (options.category !== undefined) {
    match.category = options.category;
  }

  if (options.level !== undefined) {
    match.level = options.level;
  }

  if (options.free !== undefined) {
    match.price = options.free ? 0 : { $gt: 0 };
  }

  return match;
}

export function getCourseSearchStages(search?: string): PipelineStage[] {
  if (!search) {
    return [];
  }

  const pattern = escapeRegex(search);

  return [
    {
      $match: {
        $or: [
          {
            title: {
              $regex: pattern,
              $options: "i",
            },
          },
          {
            description: {
              $regex: pattern,
              $options: "i",
            },
          },
          {
            category: {
              $regex: pattern,
              $options: "i",
            },
          },
          {
            "instructorDetails.name": {
              $regex: pattern,
              $options: "i",
            },
          },
        ],
      },
    },
  ];
}
