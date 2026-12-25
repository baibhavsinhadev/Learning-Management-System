import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import type { PaginationMeta } from "@/types";

interface CoursePaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}

export default function CoursePagination({
  pagination,
  onPageChange,
}: CoursePaginationProps) {
  const { page, totalPages, hasNextPage, hasPreviousPage } = pagination;

  if (totalPages <= 1 && page <= 1) return null;

  const pages = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => Math.max(1, Math.min(page - 2, totalPages - 4)) + index,
  );

  return (
    <nav
      aria-label="Course pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={!hasPreviousPage}
        onClick={() => onPageChange(page - 1)}
        className="course-pagination-button"
      >
        <ChevronLeftIcon className="size-4" />
      </button>

      {pages.map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          aria-label={`Page ${pageNumber}`}
          aria-current={page === pageNumber ? "page" : undefined}
          onClick={() => onPageChange(pageNumber)}
          className={`course-pagination-button ${
            page === pageNumber ? "course-pagination-active" : ""
          }`}
        >
          {pageNumber}
        </button>
      ))}

      <button
        type="button"
        aria-label="Next page"
        disabled={!hasNextPage || page >= 10_000}
        onClick={() => onPageChange(page + 1)}
        className="course-pagination-button"
      >
        <ChevronRightIcon className="size-4" />
      </button>
    </nav>
  );
}
