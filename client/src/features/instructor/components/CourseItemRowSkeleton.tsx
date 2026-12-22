import Skeleton from "@/components/ui/skeleton";

export default function CourseItemRowSkeleton() {
  return (
    <div aria-hidden="true" className="instructor-course-row-skeleton">
      {/* Course thumbnail */}
      <Skeleton className="aspect-video w-full sm:w-32 shrink-0 rounded-lg" />

      {/* Course information */}
      <div className="flex-1 min-w-0 space-y-2.5">
        {/* Title */}
        <Skeleton className="h-3.5 w-full max-w-72" />

        {/* Description */}
        <Skeleton className="h-2.5 w-4/5 max-w-96" />

        {/* Metadata */}
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-5 w-20 rounded-md" />
          <Skeleton className="h-5 w-16 rounded-md" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>

      {/* Course statistics */}
      <div className="flex items-center justify-between gap-6 sm:gap-8">
        <div className="space-y-2">
          <Skeleton className="h-2.5 w-12" />
          <Skeleton className="h-4 w-8" />
        </div>

        <div className="space-y-2">
          <Skeleton className="h-2.5 w-12" />
          <Skeleton className="h-4 w-10" />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 sm:ml-2">
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="size-9 rounded-lg" />
      </div>
    </div>
  );
}
