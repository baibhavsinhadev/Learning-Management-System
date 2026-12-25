import { useCallback } from "react";

import { AlertCircleIcon, SearchXIcon } from "lucide-react";

import { useSearchParams } from "react-router-dom";

import type { CourseCatalogQuery, CourseLevel, CourseSort } from "@/types";

import useApiQuery from "@/hooks/use-api-query";

import ExpandableSearch from "@/components/ui/expandable-search";

import { courseApiService } from "./services/course-api.service";

import CategorySkeleton from "./components/category-skeleton";
import CourseCard from "./components/course-card";
import CourseCardSkeleton from "./components/course-card-skeleton";
import CoursePagination from "./components/course-pagination";

import CourseFilters, {
  type CourseFilterValues,
} from "./components/course-filters";

const PAGE_SIZE = 12;
const COURSE_LEVELS: CourseLevel[] = ["Beginner", "Intermediate", "Advanced"];

const COURSE_SORTS: CourseSort[] = [
  "newest",
  "oldest",
  "price_asc",
  "price_desc",
  "title_asc",
];

const fetchCategories = (signal: AbortSignal) =>
  courseApiService.getCategories(signal);

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1;
}

export default function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = (searchParams.get("search") ?? "").slice(0, 100);
  const category = (searchParams.get("category") ?? "").trim().slice(0, 80);

  const rawLevel = searchParams.get("level");
  const rawSort = searchParams.get("sort");
  const rawPrice = searchParams.get("price");

  const level = COURSE_LEVELS.includes(rawLevel as CourseLevel)
    ? (rawLevel as CourseLevel)
    : "";

  const sort = COURSE_SORTS.includes(rawSort as CourseSort)
    ? (rawSort as CourseSort)
    : "newest";

  const price = rawPrice === "free" || rawPrice === "paid" ? rawPrice : "all";

  const page = parsePage(searchParams.get("page"));

  const filters: CourseFilterValues = {
    level,
    sort,
    price,
  };

  const updateParams = (
    values: Record<string, string>,
    resetPage = true,
    replace = false,
  ) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        for (const [key, value] of Object.entries(values)) {
          if (value) {
            next.set(key, value);
          } else {
            next.delete(key);
          }
        }

        if (resetPage) {
          next.delete("page");
        }

        return next;
      },
      { replace },
    );
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  // Category counts are independent of the current filters.
  const categoriesQuery = useApiQuery("course-categories", fetchCategories);

  const fetchCourses = useCallback(
    (signal: AbortSignal) => {
      const query: CourseCatalogQuery = {
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        category: category && category !== "All" ? category : undefined,
        level: level || undefined,
        sort,
        free: price === "all" ? undefined : price === "free",
      };

      return courseApiService.getCourses(query, signal);
    },
    [page, search, category, level, sort, price],
  );

  const coursesQuery = useApiQuery(
    JSON.stringify([page, search, category, level, sort, price]),
    fetchCourses,
    350,
  );

  const categories = [
    {
      category: "",
      label: "All",
      count: categoriesQuery.data?.total ?? 0,
    },
    ...(categoriesQuery.data?.categories ?? []).map((item) => ({
      ...item,
      label: item.category,
    })),
  ];

  const courses = coursesQuery.data?.items ?? [];
  const pagination = coursesQuery.data?.pagination;
  const selectedCategory = category === "All" ? "" : category;

  return (
    <div className="mb-20 min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          All Courses &amp; Curriculums
        </h1>

        <p className="mt-1.5 text-sm text-secondary/60">
          Explore our catalog of courses and curriculums.
        </p>
      </div>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="course-toolbar">
          <div className="course-toolbar-top">
            <div
              className="course-categories"
              aria-busy={categoriesQuery.loading}
            >
              {categoriesQuery.loading ? (
                Array.from({ length: 5 }, (_, index) => (
                  <CategorySkeleton key={index} />
                ))
              ) : categoriesQuery.error ? (
                <button
                  type="button"
                  className="btn-reset-filters"
                  onClick={categoriesQuery.refetch}
                >
                  Retry categories
                </button>
              ) : (
                categories.map((item) => {
                  const isSelected = selectedCategory === item.category;

                  return (
                    <button
                      key={item.category}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        updateParams({
                          category: item.category,
                        })
                      }
                      className={`course-category ${
                        isSelected ? "course-category-active" : ""
                      }`}
                    >
                      <span>{item.label}</span>

                      <span className="course-category-count">
                        {item.count}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="course-toolbar-search">
              <ExpandableSearch
                value={search}
                onChange={(value) =>
                  updateParams({ search: value.slice(0, 100) }, true, true)
                }
                placeholder="Search courses..."
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <output className="text-xs text-secondary/60">
              {coursesQuery.loading
                ? "Finding courses..."
                : coursesQuery.error
                  ? "Unable to load courses"
                  : `${pagination?.totalItems ?? 0} courses found`}
            </output>

            <CourseFilters
              filters={filters}
              onChange={(next) =>
                updateParams({
                  level: next.level,
                  sort: next.sort === "newest" ? "" : next.sort,
                  price: next.price === "all" ? "" : next.price,
                })
              }
            />
          </div>
        </div>

        <div aria-busy={coursesQuery.loading}>
          {coursesQuery.loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <CourseCardSkeleton key={index} />
              ))}
            </div>
          ) : coursesQuery.error ? (
            <div className="course-empty-state">
              <div className="course-empty-icon">
                <AlertCircleIcon className="size-6" />
              </div>

              <h3 className="text-base font-semibold text-secondary">
                Unable to load courses
              </h3>

              <p className="mt-1.5 text-sm text-secondary/60">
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
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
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
                onClick={resetFilters}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {pagination && (
          <CoursePagination
            pagination={pagination}
            onPageChange={(nextPage) =>
              updateParams({ page: String(nextPage) }, false)
            }
          />
        )}
      </main>
    </div>
  );
}
