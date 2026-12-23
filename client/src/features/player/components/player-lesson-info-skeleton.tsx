import Skeleton from "@/components/ui/skeleton";

export default function PlayerLessonInfoSkeleton() {
  return (
    <div aria-hidden="true" className="mt-6 border-t border-zinc-200 pt-6">
      {/* Lecture information */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-6 sm:flex-row sm:items-center">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-3/4 max-w-64" />
          <Skeleton className="h-3 w-24" />
        </div>

        {/* Completion button */}
        <Skeleton className="h-8 w-40 shrink-0 rounded-full" />
      </div>

      {/* About this course */}
      <div className="max-w-xl py-6">
        <Skeleton className="mb-3 h-3 w-32" />

        <div className="space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-[95%]" />
          <Skeleton className="h-3 w-[85%]" />
          <Skeleton className="h-3 w-[60%]" />
        </div>
      </div>
    </div>
  );
}
