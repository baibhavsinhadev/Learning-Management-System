import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchXIcon } from "lucide-react";
import { DUMMY_COURSES } from "@/assets/assets";
import useAuth from "@/hooks/use-auth";

import ExpandableSearch from "@/components/ui/expandable-search";

import type { CourseData } from "@/features/courses/components/course-card";
import CourseCard from "@/features/courses/components/course-card";
import CourseCardSkeleton from "@/features/courses/components/course-card-skeleton";
import CategorySkeleton from "@/features/courses/components/category-skeleton";

export default function Courses() {
  const { user } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState<CourseData[]>([]);
  const [allCourses, setAllCourses] = useState<CourseData[]>([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState<string>(
    searchParams.get("category") || "All",
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setAllCourses(DUMMY_COURSES as CourseData[]);
      setCategoriesLoading(false);
    }, 500);

    return () => window.clearTimeout(timeout);
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allCourses.forEach((course) => {
      if (course.category?.trim()) set.add(course.category.trim());
    });

    return ["All", ...Array.from(set)];
  }, [allCourses]);

  useEffect(() => {
    setLoading(true);
    if (categoriesLoading) return;

    const timeout = window.setTimeout(() => {
      const query = search.trim().toLowerCase();

      const filteredCourses = allCourses.filter((course) => {
        const matchesCategory =
          category === "All" || course.category.trim() === category;

        const matchesSearch = [
          course.title,
          course.description,
          course.instructorName,
          course.category,
        ].some((value) => value?.toLowerCase().includes(query));

        return matchesCategory && matchesSearch;
      });

      setCourses(filteredCourses);
      setLoading(false);
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [search, category, allCourses, categoriesLoading]);

  return (
    <div className="min-h-screen bg-white mb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          All Courses & Curriculams
        </h1>

        <p className="mt-1.5 text-sm text-secondary/60">
          Explore our catalog courses and curriculams
        </p>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="course-toolbar">
          <div className="course-toolbar-top">
            <div className="course-categories" aria-busy={categoriesLoading}>
              {categoriesLoading
                ? Array.from({ length: 5 }, (_, index) => (
                    <CategorySkeleton key={index} />
                  ))
                : categories.map((cat) => {
                    const count =
                      cat === "All"
                        ? allCourses.length
                        : allCourses.filter(
                            (course) => course.category?.trim() === cat,
                          ).length;

                    const isSelected = category === cat;

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        aria-pressed={isSelected}
                        className={`course-category ${
                          isSelected ? "course-category-active" : ""
                        }`}
                      >
                        <span>{cat}</span>

                        <span className="course-category-count">{count}</span>
                      </button>
                    );
                  })}
            </div>

            <div className="course-toolbar-search">
              <ExpandableSearch
                value={search}
                onChange={setSearch}
                placeholder="Search courses, instructors, topics..."
              />
            </div>
          </div>
        </div>

        {/* Course grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }, (_, index) => (
              <CourseCardSkeleton key={index} />
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <CourseCard
                course={course}
                isEnrolled={Boolean(
                  user && course.enrolledStudents?.includes(user._id),
                )}
                key={course._id}
              />
            ))}
          </div>
        ) : (
          <div className="course-empty-state">
            <div className="course-empty-icon">
              <SearchXIcon className="size-6" />
            </div>

            <h3 className="text-base font-semibold text-secondary">
              No courses found
            </h3>

            <p className="mt-1.5 text-sm text-secondary/60">
              Try a different search or select another category.
            </p>

            <button
              type="button"
              className="btn-reset-filters"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
