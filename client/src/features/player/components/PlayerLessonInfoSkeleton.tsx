import Skeleton from "@/components/ui/skeleton";

export default function PlayerLessonInfoSkeleton() {
  return (
    <div aria-hidden="true" className="mt-6 pt-6 border-t border-zinc-200">
      {/* Lecture information */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-3/4 max-w-64" />
          <Skeleton className="h-3 w-24" />
        </div>

        {/* Completion button */}
        <Skeleton className="h-8 w-40 rounded-full shrink-0" />
      </div>

      {/* About this course */}
      <div className="py-6 max-w-xl">
        <Skeleton className="h-3 w-32 mb-3" />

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
