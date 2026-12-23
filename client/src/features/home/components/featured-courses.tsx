import type { Course } from "@/types";

import { useEffect, useState } from "react";

import { ArrowRightIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { courseService } from "@/features/courses/services/course.service";
import useAuth from "@/hooks/use-auth";

import CourseCard from "@/features/courses/components/course-card";

export default function FeaturedCourses() {
  const { user } = useAuth();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchFeaturedCourses = async () => {
      try {
        const data = await courseService.getFeaturedCourses(3);
        if (active) setCourses(data);
      } catch {
        if (active) setCourses([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchFeaturedCourses();
    return () => {
      active = false;
    };
  }, []);

  const featuredCourses = courses.slice(0, 3);
  if (loading || featuredCourses.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-50 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-xl font-medium tracking-tight sm:text-2xl">
          Featured Courses
        </h2>

        <p className="mt-1 text-xs text-secondary/80 sm:text-sm">
          Curated masterclasses taught by top instructors
        </p>
      </div>

      {featuredCourses.length > 0 && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                isEnrolled={Boolean(
                  user && course.enrolledStudents?.includes(user._id),
                )}
              />
            ))}
          </div>

          <div className="pt-2 text-center">
            <Link to="/courses" className="btn-browse-all">
              Browse all courses
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
