import { useEffect, useState } from "react";

import {
  BookOpenIcon,
  CheckCircleIcon,
  PlayCircleIcon,
  TrophyIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import type { EnrolledCourse } from "@/types";

import Skeleton from "@/components/ui/skeleton";
import useAuth from "@/hooks/use-auth";

import { courseService } from "@/features/courses/services/course.service";

import MyLearningCardSkeleton from "./components/my-learning-card-skeleton";
import MyLearningEmptyState from "./components/my-learning-empty-state";

export default function MyLearningPage() {
  const { user, isAuthLoading, openAuthModal } = useAuth();

  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      setCourses([]);
      setLoading(false);
      return;
    }

    const userId = user._id;
    let isActive = true;
    const fetchEnrolledCourses = async () => {
      setLoading(true);

      try {
        const data = await courseService.getEnrolledCourses(userId);
        if (isActive) {
          setCourses(data);
        }
      } catch {
        if (!isActive) return;
        setCourses([]);

        toast.error("Unable to load enrolled courses", {
          description: "Something went wrong. Please try again.",
        });
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    void fetchEnrolledCourses();
    return () => {
      isActive = false;
    };
  }, [user, isAuthLoading]);

  const isPageLoading = loading || isAuthLoading;

  if (!isAuthLoading && !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <BookOpenIcon className="mx-auto mb-3 h-10 w-10 text-primary" />
        <h2 className="mb-2 text-xl font-medium">My Learning</h2>

        <p className="mb-6 text-xs text-secondary/65">
          Please sign in to access your enrolled courses and view your learning
          progress.
        </p>

        <button onClick={() => openAuthModal()} className="btn-cta-primary">
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl bg-white px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-zinc-100 py-10 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-secondary">
            My Courses & Learning
          </h1>

          <p className="mt-1.5 text-sm text-secondary/65">
            Manage and track your learning progress
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isPageLoading ? (
            <Skeleton className="h-4 w-28" />
          ) : (
            <span className="text-sm text-secondary/80">
              {courses.length} enrolled{" "}
              {courses.length === 1 ? "course" : "courses"}
            </span>
          )}
        </div>
      </div>

      {isPageLoading ? (
        <div
          role="status"
          aria-label="Loading enrolled courses"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <MyLearningCardSkeleton key={index} />
          ))}
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const isCompleted = Boolean(
              course.isCompleted ||
              (course.lectures?.length > 0 &&
                course.completedLecturesCount >= course.lectures.length) ||
              course.progressPercentage === 100,
            );

            return (
              <Link
                to={`/learn/${course._id}`}
                key={course._id}
                className="my-learning-card"
              >
                <div>
                  <div className="relative aspect-video w-full overflow-hidden bg-secondary/5">
                    <img
                      src={course.thumbnail}
                      alt={`${course.title} thumbnail`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />

                    {isCompleted && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-primary">
                        <TrophyIcon className="size-3" />
                        Completed
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <span className="text-[10px] font-semibold tracking-wider text-primary uppercase">
                      {course.category}
                    </span>

                    <h3 className="mt-1 mb-2 line-clamp-2 text-sm font-semibold">
                      {course.title}
                    </h3>

                    <p className="mb-4 text-xs text-secondary/45">
                      {course.instructorName}
                    </p>

                    <div className="mb-2 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Progress</span>

                        <span className="text-primary">
                          {course.progressPercentage}%
                        </span>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/5">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-300"
                          style={{ width: `${course.progressPercentage}%` }}
                        />
                      </div>

                      <div className="text-[11px] text-secondary/45">
                        {course.completedLecturesCount} of{" "}
                        {course.lectures.length} lessons completed
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-auto p-5 pt-0">
                  <span
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${isCompleted ? "border border-indigo-200 bg-indigo-50 text-primary hover:bg-indigo-100" : "bg-primary text-white"}`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircleIcon className="size-4 text-primary" />
                        Completed
                      </>
                    ) : (
                      <>
                        <PlayCircleIcon className="size-4" />
                        Resume Learning
                      </>
                    )}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <MyLearningEmptyState />
      )}
    </div>
  );
}
