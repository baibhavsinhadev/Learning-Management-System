import type { Course } from "@/types";

import { useEffect, useMemo, useState } from "react";

import { SearchXIcon } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { courseService } from "./services/course.service";
import ExpandableSearch from "@/components/ui/expandable-search";
import useAuth from "@/hooks/use-auth";

import CategorySkeleton from "./components/category-skeleton";
import CourseCard from "./components/course-card";
import CourseCardSkeleton from "./components/course-card-skeleton";

export default function CoursesPage() {
  const { user } = useAuth();

  const [searchParams] = useSearchParams();

  const [courses, setCourses] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState<string>(
    searchParams.get("category") || "All",
  );

  useEffect(() => {
    let isActive = true;
    const fetchCourses = async () => {
      try {
        const data = await courseService.getCourses();

        if (isActive) {
          setAllCourses(data);
        }
      } catch (error) {
        if (isActive) {
          console.error("Failed to fetch courses:", error);
          setAllCourses([]);
        }
      } finally {
        if (isActive) {
          setCategoriesLoading(false);
        }
      }
    };

    void fetchCourses();
    return () => {
      isActive = false;
    };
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
    <div className="mb-20 min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          All Courses & Curriculams
        </h1>

        <p className="mt-1.5 text-sm text-secondary/60">
          Explore our catalog courses and curriculams
        </p>
      </div>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <CourseCardSkeleton key={index} />
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
