import type { InstructorCourseListDTO } from "@/types";

import { EyeIcon, ImageIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { Link } from "react-router-dom";

import { formatCoursePrice } from "@/utils/price";
import { formatCourseDuration } from "@/utils/duration";

import { getCourseDeletionRestriction } from "../utils/instructor-course";

interface CourseItemRowProps {
  course: InstructorCourseListDTO;
  onDeleteCourse: (courseId: string) => void;
}

export default function CourseItemRow({
  course,
  onDeleteCourse,
}: CourseItemRowProps) {
  const isPublished = course.status === "published";
  const deletionRestriction = getCourseDeletionRestriction(course);

  return (
    <div className="flex flex-col items-start justify-between gap-4 p-4 transition hover:bg-zinc-50 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={`${course.title} thumbnail`}
            className="h-12 w-16 shrink-0 rounded-md bg-secondary/5 object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md bg-secondary/5">
            <ImageIcon
              className="size-5 text-secondary/25"
              aria-hidden="true"
            />
          </div>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xs font-medium">{course.title}</h3>

            <span
              className={`instructor-course-status ${
                isPublished ? "is-published" : "is-draft"
              }`}
            >
              <span
                className="instructor-course-status-dot"
                aria-hidden="true"
              />

              {isPublished ? "Published" : "Draft"}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-secondary/45">
            <span className="font-medium text-primary">{course.category}</span>

            <span>{course.level}</span>

            <span>
              {course.lectureCount}{" "}
              {course.lectureCount === 1 ? "lesson" : "lessons"}
            </span>

            <span>{formatCourseDuration(course.totalDurationSeconds)}</span>
          </div>

          {deletionRestriction && !isPublished && (
            <p className="mt-1 text-[10px] text-secondary/45">
              {deletionRestriction}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
        <span className="mr-2 text-xs font-medium">
          {formatCoursePrice(course.price, course.currency)}
        </span>

        <Link
          to={`/instructor/editor/${course._id}`}
          className="btn-nav-icon"
          title="Edit course"
          aria-label={`Edit ${course.title}`}
        >
          <PencilIcon className="size-4" />
        </Link>

        {isPublished ? (
          <Link
            to={`/courses/${course._id}`}
            className="btn-nav-icon"
            title="View public page"
            aria-label={`View ${course.title}`}
          >
            <EyeIcon className="size-4" />
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="btn-nav-icon cursor-not-allowed opacity-40"
            title="Draft courses are not publicly visible"
            aria-label="Public page unavailable for draft course"
          >
            <EyeIcon className="size-4" />
          </button>
        )}

        <button
          type="button"
          disabled={Boolean(deletionRestriction)}
          onClick={() => onDeleteCourse(course._id)}
          className="btn-delete disabled:cursor-not-allowed disabled:opacity-40"
          title={deletionRestriction ?? "Delete course"}
          aria-label={deletionRestriction ?? `Delete ${course.title}`}
        >
          <Trash2Icon className="size-4" />
        </button>
      </div>
    </div>
  );
}
