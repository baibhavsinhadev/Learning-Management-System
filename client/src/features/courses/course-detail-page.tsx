import { useCallback, useState } from "react";

import {
  AlertCircleIcon,
  ArrowLeftIcon,
  BookOpenIcon,
  ClockIcon,
  UserRoundIcon,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import type { PublicLectureDTO } from "@/types";

import useApiQuery from "@/hooks/use-api-query";

import { formatCourseDuration } from "@/utils/duration";

import { courseApiService } from "./services/course-api.service";

import CourseDetailSkeleton from "./components/course-detail-skeleton";
import CourseCurriculumList from "./components/course-curriculum-list";
import CourseEnrollCard from "./components/course-enroll-card";
import CoursePreviewModal from "./components/course-preview-modal";

interface CourseDetailContentProps {
  courseId: string;
}

function CourseDetailContent({ courseId }: CourseDetailContentProps) {
  const [previewLecture, setPreviewLecture] = useState<PublicLectureDTO | null>(
    null,
  );

  const fetchCourse = useCallback(
    (signal: AbortSignal) => courseApiService.getCourseById(courseId, signal),
    [courseId],
  );

  const {
    data: course,
    loading,
    error,
    refetch,
  } = useApiQuery(`course-detail:${courseId}`, fetchCourse);

  if (loading) {
    return <CourseDetailSkeleton />;
  }

  if (error || !course) {
    return (
      <div className="mx-auto min-h-[65vh] max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="course-empty-state">
          <div className="course-empty-icon">
            <AlertCircleIcon className="size-6" />
          </div>

          <h1 className="text-lg font-semibold text-secondary">
            Unable to load course
          </h1>

          <p className="mt-2 text-sm text-secondary/60">
            {error ?? "This course is unavailable."}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              className="btn-reset-filters"
              onClick={refetch}
            >
              Try again
            </button>

            <Link
              to="/courses"
              className="text-xs font-medium text-primary hover:underline"
            >
              Browse courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-5">
      {/* Back navigation */}
      <div className="border-b border-zinc-100">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary/60 transition-colors hover:text-primary"
          >
            <ArrowLeftIcon className="size-3.5" />
            Back to courses
          </Link>
        </div>
      </div>

      {/* Course information */}
      <div className="border-b border-zinc-100 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {course.category}
                </span>

                <span className="rounded-full bg-secondary/5 px-3 py-1 text-xs font-medium text-secondary/70">
                  {course.level}
                </span>
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-secondary sm:text-4xl">
                {course.title}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed whitespace-pre-line text-secondary/65">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-secondary/60">
                <div className="flex items-center gap-1.5">
                  <UserRoundIcon className="size-3.5" />

                  <span>
                    Created by{" "}
                    <span className="font-medium text-secondary">
                      {course.instructorName}
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <BookOpenIcon className="size-3.5" />

                  <span>
                    {course.lectureCount}{" "}
                    {course.lectureCount === 1 ? "lesson" : "lessons"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <ClockIcon className="size-3.5" />

                  <span>
                    {formatCourseDuration(course.totalDurationSeconds)}
                  </span>
                </div>
              </div>

              {/* Curriculum */}
              <div className="max-w-3xl pt-15 pb-20 lg:pb-40">
                <h2 className="mb-1 text-xl font-medium">
                  Curriculum &amp; Syllabus
                </h2>

                <p className="mb-6 text-xs text-secondary/65">
                  {course.lectureCount}{" "}
                  {course.lectureCount === 1 ? "lesson" : "lessons"} ·{" "}
                  {formatCourseDuration(course.totalDurationSeconds)}
                </p>

                <CourseCurriculumList
                  lectures={course.lectures}
                  onPreview={setPreviewLecture}
                />
              </div>
            </div>

            {/* Course purchase information */}
            <CourseEnrollCard course={course} onPreview={setPreviewLecture} />
          </div>
        </div>
      </div>

      {previewLecture && (
        <CoursePreviewModal
          key={previewLecture._id}
          courseId={course._id}
          lecture={previewLecture}
          onClose={() => setPreviewLecture(null)}
        />
      )}
    </div>
  );
}

export default function CourseDetailPage() {
  const { courseId } = useParams<{
    courseId: string;
  }>();

  if (!courseId || !/^[a-fA-F0-9]{24}$/.test(courseId)) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <AlertCircleIcon className="size-8 text-secondary/40" />

        <h1 className="text-lg font-semibold">Course not found</h1>

        <p className="text-sm text-secondary/60">
          The requested course is unavailable.
        </p>

        <Link
          to="/courses"
          className="text-sm font-medium text-primary hover:underline"
        >
          Browse courses
        </Link>
      </div>
    );
  }

  return <CourseDetailContent key={courseId} courseId={courseId} />;
}
