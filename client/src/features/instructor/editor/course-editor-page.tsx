import { useCallback } from "react";

import { AlertCircleIcon } from "lucide-react";

import { Link, Navigate, useParams } from "react-router-dom";

import useAuth from "@/hooks/use-auth";
import useApiQuery from "@/hooks/use-api-query";

import { instructorCourseService } from "../services/instructor-course.service";

import CourseEditorForm from "./components/course-editor-form";
import CourseEditorSkeleton from "./components/course-editor-skeleton";

interface ExistingCourseEditorProps {
  courseId: string;
  instructorId: string;
}

function ExistingCourseEditor({
  courseId,
  instructorId,
}: ExistingCourseEditorProps) {
  const fetchCourse = useCallback(
    (signal: AbortSignal) =>
      instructorCourseService.getCourseById(courseId, signal),
    [courseId],
  );

  const {
    data: course,
    loading,
    error,
    refetch,
  } = useApiQuery(
    JSON.stringify(["instructor-course", instructorId, courseId]),
    fetchCourse,
  );

  if (loading) {
    return <CourseEditorSkeleton />;
  }

  if (error || !course) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 px-5 text-center">
        <AlertCircleIcon className="size-8 text-secondary/35" />

        <h1 className="text-lg font-semibold">Unable to open course</h1>

        <p className="max-w-sm text-sm text-secondary/60">
          {error ?? "This course is unavailable."}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <button type="button" className="btn-reset-filters" onClick={refetch}>
            Try again
          </button>

          <Link
            to="/instructor"
            className="text-xs font-medium text-primary hover:underline"
          >
            Back to Studio
          </Link>
        </div>
      </div>
    );
  }

  return <CourseEditorForm key={course._id} initialCourse={course} />;
}

export default function CourseEditorPage() {
  const { courseId } = useParams<{
    courseId: string;
  }>();

  const { user, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return <CourseEditorSkeleton />;
  }

  if (!user || user.role !== "instructor") {
    return <Navigate to="/" replace />;
  }

  if (!courseId) {
    return <CourseEditorForm key={`${user._id}:create`} />;
  }

  if (!/^[a-fA-F0-9]{24}$/.test(courseId)) {
    return <Navigate to="/instructor" replace />;
  }

  return (
    <ExistingCourseEditor
      key={`${user._id}:${courseId}`}
      courseId={courseId}
      instructorId={user._id}
    />
  );
}
