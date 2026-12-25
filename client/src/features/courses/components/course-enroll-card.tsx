import type { CourseDetailDTO, PublicLectureDTO } from "@/types";

import {
  BookOpenIcon,
  ClockIcon,
  ImageIcon,
  LayersIcon,
  PlayIcon,
} from "lucide-react";

import { formatCoursePrice } from "@/utils/price";
import { formatCourseDuration } from "@/utils/duration";

interface CourseEnrollCardProps {
  course: CourseDetailDTO;
  onPreview: (lecture: PublicLectureDTO) => void;
}

export default function CourseEnrollCard({
  course,
  onPreview,
}: CourseEnrollCardProps) {
  const firstPreview = course.lectures.find((lecture) => lecture.freePreview);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      <div className="group relative aspect-video overflow-hidden rounded-t-lg bg-secondary/5">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={`${course.title} thumbnail`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageIcon className="size-12 text-zinc-300" aria-hidden="true" />
          </div>
        )}

        {firstPreview && (
          <button
            type="button"
            className="video-overlay-btn"
            aria-label="Watch free course preview"
            onClick={() => onPreview(firstPreview)}
          >
            <div className="play-circle">
              <PlayIcon className="size-4 fill-primary text-primary" />
            </div>
          </button>
        )}
      </div>

      <div className="p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-xl font-medium">
            {formatCoursePrice(course.price, course.currency)}
          </span>
        </div>

        <button
          type="button"
          disabled
          className="btn-enroll cursor-not-allowed opacity-60"
        >
          Enrollment coming soon
        </button>

        <p className="mt-2 text-center text-xs text-secondary/50">
          Course enrollment is not available yet.
        </p>

        <ul className="mt-5 space-y-3 text-xs text-secondary/80">
          <li className="flex items-center gap-2">
            <BookOpenIcon className="size-3.5 text-primary" />
            {course.lectureCount} lessons
          </li>

          <li className="flex items-center gap-2">
            <ClockIcon className="size-3.5 text-primary" />
            {formatCourseDuration(course.totalDurationSeconds)} of video content
          </li>

          <li className="flex items-center gap-2">
            <LayersIcon className="size-3.5 text-primary" />
            {course.level} level
          </li>

          {firstPreview && (
            <li className="flex items-center gap-2">
              <PlayIcon className="size-3.5 text-primary" />
              Free preview available
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
