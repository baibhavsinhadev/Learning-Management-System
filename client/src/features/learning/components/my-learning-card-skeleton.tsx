import Skeleton from "@/components/ui/skeleton";

export default function MyLearningCardSkeleton() {
  return (
    <div className="my-learning-card" aria-hidden="true">
      <div>
        {/* Thumbnail */}
        <Skeleton className="aspect-video w-full rounded-none" />

        <div className="p-5">
          {/* Category */}
          <Skeleton className="mb-2 h-2.5 w-20" />

          {/* Course title */}
          <div className="mb-2 space-y-1.5">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-3/4" />
          </div>

          {/* Instructor */}
          <Skeleton className="mb-4 h-3 w-28" />

          {/* Progress */}
          <div className="mb-2 space-y-1.5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-3 w-8" />
            </div>

            <Skeleton className="h-1.5 w-full rounded-full" />

            <Skeleton className="h-2.5 w-36" />
          </div>
        </div>
      </div>

      {/* Resume learning button */}
      <div className="mt-auto p-5 pt-0">
        <Skeleton className="h-9 w-full rounded-xl" />
      </div>
    </div>
  );
}
