import type { CourseLevel, CourseSort } from "@/types";

export interface CourseFilterValues {
  level: CourseLevel | "";
  sort: CourseSort;
  price: "all" | "free" | "paid";
}

interface CourseFiltersProps {
  filters: CourseFilterValues;
  onChange: (filters: CourseFilterValues) => void;
}

export default function CourseFilters({
  filters,
  onChange,
}: CourseFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Course level"
        className="course-filter-select"
        value={filters.level}
        onChange={(event) =>
          onChange({
            ...filters,
            level: event.target.value as CourseFilterValues["level"],
          })
        }
      >
        <option value="">All levels</option>
        <option value="Beginner">Beginner</option>
        <option value="Intermediate">Intermediate</option>
        <option value="Advanced">Advanced</option>
      </select>

      <select
        aria-label="Course price"
        className="course-filter-select"
        value={filters.price}
        onChange={(event) =>
          onChange({
            ...filters,
            price: event.target.value as CourseFilterValues["price"],
          })
        }
      >
        <option value="all">All prices</option>
        <option value="free">Free courses</option>
        <option value="paid">Paid courses</option>
      </select>

      <select
        aria-label="Sort courses"
        className="course-filter-select"
        value={filters.sort}
        onChange={(event) =>
          onChange({
            ...filters,
            sort: event.target.value as CourseSort,
          })
        }
      >
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="price_asc">Price: Low to high</option>
        <option value="price_desc">Price: High to low</option>
        <option value="title_asc">Title: A-Z</option>
      </select>
    </div>
  );
}
