import Skeleton from "@/components/ui/skeleton";

export default function CourseCardSkeleton() {
  return (
    <div className="course-card course-card-skeleton" aria-hidden="true">
      <div>
        {/* Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden">
          <Skeleton className="size-full rounded-none" />

          <Skeleton className="absolute top-3 right-3 h-4.5 w-16 rounded-full bg-zinc-200" />
        </div>

        {/* Course information */}
        <div className="p-5">
          <Skeleton className="mb-2.5 h-3 w-24" />

          <div className="mb-3 flex flex-col gap-1.5">
            <Skeleton className="h-4 w-[95%]" />
            <Skeleton className="h-4 w-[65%]" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-[80%]" />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between border-t border-zinc-100 p-5">
        <div className="flex items-center gap-1.5">
          <Skeleton className="size-3.5" />
          <Skeleton className="h-3 w-14" />
        </div>

        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-9" />
          <Skeleton className="h-7 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}
