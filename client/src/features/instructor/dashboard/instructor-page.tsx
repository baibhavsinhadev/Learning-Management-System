import { useCallback, useRef, useState } from "react";

import {
  AlertCircleIcon,
  BookOpenIcon,
  FilePenLineIcon,
  GlobeIcon,
  PlusIcon,
} from "lucide-react";

import { Link, Navigate, useSearchParams } from "react-router-dom";

import { toast } from "sonner";

import type { InstructorCourseListDTO } from "@/types";

import useAuth from "@/hooks/use-auth";
import useApiQuery from "@/hooks/use-api-query";

import ConfirmDialog from "@/components/ui/confirm-dialog";

import CoursePagination from "@/features/courses/components/course-pagination";

import { instructorCourseService } from "../services/instructor-course.service";

import { instructorStatsService } from "../services/instructor-stats.service";

import { getCourseDeletionRestriction } from "./utils/instructor-course";

import CourseItemRow from "./components/course-item-row";
import CourseItemRowSkeleton from "./components/course-item-row-skeleton";
import InstructorEmptyState from "./components/instructor-empty-state";
import StatCard from "./components/stat-card";
import StatCardSkeleton from "./components/stat-card-skeleton";

import CourseStatusFilter, {
  type InstructorStatusFilter,
} from "./components/course-status-filter";

const PAGE_SIZE = 12;

const fetchStats = (signal: AbortSignal) =>
  instructorStatsService.getStats(signal);

function parsePage(value: string | null): number {
  const page = Number(value);

  return Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1;
}

interface InstructorDashboardProps {
  instructorId: string;
}

function InstructorDashboard({ instructorId }: InstructorDashboardProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [isDeleting, setIsDeleting] = useState(false);

  const [courseToDelete, setCourseToDelete] =
    useState<InstructorCourseListDTO | null>(null);

  const deleteLockRef = useRef(false);

  const rawStatus = searchParams.get("status");

  const status: InstructorStatusFilter =
    rawStatus === "draft" || rawStatus === "published" ? rawStatus : "all";

  const page = parsePage(searchParams.get("page"));

  const fetchCourses = useCallback(
    (signal: AbortSignal) =>
      instructorCourseService.getCourses(
        {
          page,
          limit: PAGE_SIZE,
          status: status === "all" ? undefined : status,
        },
        signal,
      ),
    [page, status],
  );

  const coursesQuery = useApiQuery(
    JSON.stringify(["instructor-courses", instructorId, page, status]),
    fetchCourses,
  );

  const statsQuery = useApiQuery(
    `instructor-stats:${instructorId}`,
    fetchStats,
  );

  const courses = coursesQuery.data?.items ?? [];

  const pagination = coursesQuery.data?.pagination;

  const stats = [
    {
      icon: <BookOpenIcon className="size-4" />,
      label: "Courses",
      value: statsQuery.data?.totalCourses ?? 0,
      description: "Total courses authored",
    },
    {
      icon: <GlobeIcon className="size-4" />,
      label: "Published",
      value: statsQuery.data?.publishedCourses ?? 0,
      description: "Publicly available courses",
    },
    {
      icon: <FilePenLineIcon className="size-4" />,
      label: "Drafts",
      value: statsQuery.data?.draftCourses ?? 0,
      description: "Unpublished courses",
    },
  ];

  const handleStatusChange = (nextStatus: InstructorStatusFilter) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (nextStatus === "all") {
        next.delete("status");
      } else {
        next.set("status", nextStatus);
      }

      next.delete("page");

      return next;
    });
  };

  const handlePageChange = (nextPage: number) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (nextPage <= 1) {
        next.delete("page");
      } else {
        next.set("page", String(nextPage));
      }

      return next;
    });
  };

  const handleDelete = (courseId: string) => {
    const selectedCourse = courses.find((course) => course._id === courseId);

    if (!selectedCourse) return;

    const restriction = getCourseDeletionRestriction(selectedCourse);

    if (restriction) {
      toast.warning("Course cannot be deleted", {
        description: restriction,
      });

      return;
    }

    setCourseToDelete(selectedCourse);
  };

  const closeDeleteDialog = () => {
    if (deleteLockRef.current) return;

    setCourseToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete || deleteLockRef.current) {
      return;
    }

    const { _id, title } = courseToDelete;

    deleteLockRef.current = true;
    setIsDeleting(true);

    try {
      await instructorCourseService.deleteCourse(_id);

      setCourseToDelete(null);

      if (courses.length === 1 && page > 1) {
        handlePageChange(page - 1);
      }

      coursesQuery.refetch();
      statsQuery.refetch();

      toast.success("Course deleted", {
        description: `"${title}" has been removed successfully.`,
      });
    } catch (error: unknown) {
      toast.error("Unable to delete course", {
        description:
          error instanceof Error ? error.message : "Please try again.",
      });

      setCourseToDelete(null);

      // Reconcile state after conflicts or
      // uncertain network outcomes.
      coursesQuery.refetch();
      statsQuery.refetch();
    } finally {
      deleteLockRef.current = false;
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Dashboard header */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight text-secondary">
              Instructor Panel
            </h1>

            <p className="mt-1.5 text-sm text-secondary/65">
              Create and manage your courses.
            </p>
          </div>

          <Link to="/instructor/editor" className="btn-create-course">
            <PlusIcon className="size-4" />
            Create New Course
          </Link>
        </div>

        {/* Dashboard statistics */}
        <div
          className="mb-8 flex gap-4 max-md:flex-wrap"
          aria-busy={statsQuery.loading}
        >
          {statsQuery.loading ? (
            Array.from({ length: 3 }, (_, index) => (
              <StatCardSkeleton key={index} />
            ))
          ) : statsQuery.error ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <AlertCircleIcon className="size-4 text-secondary/50" />

                <p className="text-xs text-secondary/65">
                  Unable to load dashboard statistics.
                </p>
              </div>

              <button
                type="button"
                className="text-xs font-medium text-primary hover:underline"
                onClick={statsQuery.refetch}
              >
                Try again
              </button>
            </div>
          ) : (
            stats.map((stat) => <StatCard key={stat.label} {...stat} />)
          )}
        </div>

        {/* Course management */}
        <div className="rounded-2xl border border-zinc-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-zinc-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-medium">Your Courses</h2>

              <output className="mt-0.5 block text-xs text-secondary/65">
                {coursesQuery.loading
                  ? "Loading your courses..."
                  : coursesQuery.error
                    ? "Unable to load courses"
                    : `${pagination?.totalItems ?? 0} courses found`}
              </output>
            </div>

            <CourseStatusFilter value={status} onChange={handleStatusChange} />
          </div>

          <div
            className="overflow-hidden rounded-b-2xl"
            aria-busy={coursesQuery.loading}
          >
            {coursesQuery.loading ? (
              <div className="divide-y divide-zinc-100">
                {Array.from({ length: 5 }, (_, index) => (
                  <CourseItemRowSkeleton key={index} />
                ))}
              </div>
            ) : coursesQuery.error ? (
              <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
                <AlertCircleIcon className="size-8 text-secondary/30" />

                <h3 className="text-sm font-semibold">
                  Unable to load courses
                </h3>

                <p className="max-w-sm text-xs text-secondary/60">
                  {coursesQuery.error}
                </p>

                <button
                  type="button"
                  className="btn-reset-filters"
                  onClick={coursesQuery.refetch}
                >
                  Try again
                </button>
              </div>
            ) : courses.length > 0 ? (
              <div className="divide-y divide-zinc-100">
                {courses.map((course) => (
                  <CourseItemRow
                    key={course._id}
                    course={course}
                    onDeleteCourse={handleDelete}
                  />
                ))}
              </div>
            ) : status === "all" && page === 1 ? (
              <InstructorEmptyState />
            ) : (
              <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
                <BookOpenIcon className="size-8 text-secondary/25" />

                <h3 className="text-sm font-semibold">No courses found</h3>

                <p className="text-xs text-secondary/60">
                  Try selecting another course status.
                </p>

                <button
                  type="button"
                  className="text-xs font-medium text-primary hover:underline"
                  onClick={() => handleStatusChange("all")}
                >
                  Show all courses
                </button>
              </div>
            )}

            {pagination && (
              <div className="px-4 pb-6">
                <CoursePagination
                  pagination={pagination}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Course deletion confirmation */}
      <ConfirmDialog
        isOpen={Boolean(courseToDelete)}
        title="Delete course?"
        description="This empty draft course will be permanently deleted. This action cannot be undone."
        itemName={courseToDelete?.title}
        itemLabel="Course to delete"
        confirmLabel="Delete Course"
        holdDuration={1500}
        isLoading={isDeleting}
        onClose={closeDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function InstructorPanel() {
  const { user, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <output className="sr-only">Restoring instructor session</output>

        <div aria-hidden="true" className="flex flex-wrap gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (!user || user.role !== "instructor") {
    return <Navigate to="/" replace />;
  }

  return <InstructorDashboard key={user._id} instructorId={user._id} />;
}
