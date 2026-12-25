import { ArrowRightIcon } from "lucide-react";
import { Link } from "react-router-dom";

import useApiQuery from "@/hooks/use-api-query";

import { courseApiService } from "@/features/courses/services/course-api.service";

import CourseCard from "@/features/courses/components/course-card";
import CourseCardSkeleton from "@/features/courses/components/course-card-skeleton";

const fetchFeaturedCourses = (signal: AbortSignal) =>
  courseApiService.getFeaturedCourses(3, signal);

export default function FeaturedCourses() {
  const { data, loading, error, refetch } = useApiQuery(
    "featured-courses",
    fetchFeaturedCourses,
  );

  const courses = data ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-50 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-xl font-medium tracking-tight sm:text-2xl">
          Featured Courses
        </h2>

        <p className="mt-1 text-xs text-secondary/80 sm:text-sm">
          Discover the latest courses from our instructors.
        </p>
      </div>

      <div className="space-y-8" aria-busy={loading}>
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <CourseCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="course-empty-state">
            <h3 className="text-base font-semibold text-secondary">
              Unable to load featured courses
            </h3>

            <p className="mt-1.5 text-sm text-secondary/60">{error}</p>

            <button
              type="button"
              className="btn-reset-filters"
              onClick={refetch}
            >
              Try again
            </button>
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-10 text-center">
            <h3 className="font-semibold text-secondary">
              New courses coming soon
            </h3>

            <p className="mt-2 text-sm text-secondary/60">
              Check back for our latest learning experiences.
            </p>
          </div>
        )}

        <div className="pt-2 text-center">
          <Link to="/courses" className="btn-browse-all">
            Browse all courses
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
