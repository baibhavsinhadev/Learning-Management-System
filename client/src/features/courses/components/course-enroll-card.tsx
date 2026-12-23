import type { Course } from "@/types";

import { CheckIcon, PlayIcon } from "lucide-react";

import COURSE_FEATURES from "../constants/course.constants";

interface CourseEnrollCardProps {
  course: Course;
  isEnrolled: boolean;
  enrolling: boolean;
  onEnroll: () => void;
  onPreview: (video: { title: string; url: string }) => void;
}

export default function CourseEnrollCard({
  course,
  isEnrolled,
  enrolling,
  onEnroll,
  onPreview,
}: CourseEnrollCardProps) {
  const hasFreePreview = course.lectures?.some(
    (lecture) => lecture.freePreview,
  );

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      <div className="group relative aspect-video overflow-hidden rounded-t-lg bg-secondary/5">
        <img
          src={course.thumbnail}
          alt={`${course.title} thumbnail`}
          className="h-full w-full object-cover"
        />

        {hasFreePreview && (
          <button
            className="video-overlay-btn"
            title="Watch Free Preview"
            onClick={() => {
              const firstPreview = course.lectures.find(
                (lecture) => lecture.freePreview,
              );

              if (firstPreview) {
                onPreview({
                  title: firstPreview.title,
                  url: firstPreview.videoUrl,
                });
              }
            }}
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
            {course.price === 0 ? "FREE" : `$${course.price}`}
          </span>
        </div>

        <button onClick={onEnroll} disabled={enrolling} className="btn-enroll">
          {enrolling
            ? "Processing..."
            : isEnrolled
              ? "Go to Classroom"
              : course.price === 0
                ? "Enroll for Free"
                : "Enroll Now"}
        </button>

        <ul className="mt-4 space-y-2 text-xs text-secondary/80">
          {COURSE_FEATURES.map((text, index) => (
            <li key={index} className="flex items-center gap-2">
              <CheckIcon className="h-3.5 w-3.5 text-primary" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
