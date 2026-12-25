import type { Course, CourseCatalogDTO, CourseProgressSummary } from "@/types";

import { BookOpenIcon, ImageIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { formatCoursePrice } from "@/utils/price.ts";

type CourseCardData = (Course | CourseCatalogDTO) &
  Partial<CourseProgressSummary>;

interface CourseCardProps {
  course: CourseCardData;
  isEnrolled?: boolean;
}

export default function CourseCard({ course, isEnrolled }: CourseCardProps) {
  const lectureCount =
    "lectureCount" in course ? course.lectureCount : course.lectures.length;

  const priceInCents =
    "currency" in course ? course.price : Math.round(course.price * 100);

  const isFree = priceInCents === 0;
  const formattedPrice = formatCoursePrice(priceInCents);

  return (
    <Link
      to={`/${isEnrolled ? "learn" : "courses"}/${course._id}`}
      className="group course-card"
    >
      <div>
        <div className="relative aspect-video w-full overflow-hidden bg-secondary/5">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={`${course.title} thumbnail`}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-zinc-100">
              <ImageIcon className="size-10 text-zinc-300" aria-hidden="true" />
            </div>
          )}

          <div className="absolute top-3 right-3">
            <span className="rounded-full border border-zinc-100 bg-zinc-50 px-2 py-0.5 text-[10px] font-medium text-secondary/80">
              {course.category}
            </span>
          </div>

          {isEnrolled && typeof course.progressPercentage === "number" && (
            <div className="absolute right-3 bottom-2 left-3 rounded-lg border border-zinc-200 bg-white p-2">
              <div className="mb-1 flex justify-between text-[10px] font-semibold">
                <span>Progress</span>
                <span className="text-primary tabular-nums">
                  {course.progressPercentage}%
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/5">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${course.progressPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-5">
          <p className="mb-1.5 text-xs font-medium text-secondary/65">
            {course.instructorName}
          </p>

          <h3 className="course-card-title">{course.title}</h3>

          <p className="line-clamp-2 text-xs leading-relaxed text-secondary/65">
            {course.description}
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-zinc-100 p-5">
        <div className="flex items-center gap-1.5 text-xs text-secondary/65">
          <BookOpenIcon className="h-3.5 w-3.5 text-primary" />

          <span>
            {lectureCount} {lectureCount <= 1 ? "lesson" : "lessons"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div>
            {isFree ? (
              <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                Free
              </span>
            ) : (
              <span className="text-sm font-medium tabular-nums">
                {formattedPrice}
              </span>
            )}
          </div>

          <span className="btn-pill-primary">
            {isEnrolled
              ? course.progressPercentage === 100
                ? "Completed"
                : "Continue"
              : "Details"}
          </span>
        </div>
      </div>
    </Link>
  );
}
