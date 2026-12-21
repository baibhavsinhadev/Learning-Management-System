import Skeleton from "@/components/ui/skeleton";
import PlayerLessonInfoSkeleton from "@/features/player/components/PlayerLessonInfoSkeleton";
import PlayerRightSidebarSkeleton from "@/features/player/components/PlayerRightSidebarSkeleton";

interface CoursePlayerSkeletonProps {
  sidebarOpen?: boolean;
}

export default function CoursePlayerSkeleton({
  sidebarOpen = true,
}: CoursePlayerSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading course player"
      className="h-full w-full bg-white flex flex-col lg:flex-row antialiased font-urbanist select-none overflow-hidden pt-5"
    >
      {/* Mobile header */}
      <div
        aria-hidden="true"
        className="lg:hidden flex items-center justify-between px-4 py-2 border-b border-zinc-200 bg-zinc-50 shrink-0"
      >
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-7 w-28 rounded-md" />
      </div>

      {/* Main player */}
      <main
        aria-hidden="true"
        className="flex-1 min-h-0 min-w-0 overflow-y-auto px-4 sm:px-8 xl:px-12 py-6 sm:py-8 bg-white"
      >
        <div className="max-w-4xl 2xl:max-w-5xl mx-auto w-full">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-1.5 mb-5">
            <Skeleton className="h-3 w-12" />

            <span className="text-secondary/20 text-xs">/</span>

            <Skeleton className="h-3 w-16" />

            <span className="text-secondary/20 text-xs">/</span>

            <Skeleton className="h-3 w-32 max-w-full" />
          </div>

          {/* Lecture heading */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
            <div className="flex-1 min-w-0 space-y-2">
              <Skeleton className="h-6 sm:h-8 lg:h-9 w-[90%] max-w-96" />
              <Skeleton className="h-3 w-28" />
            </div>

            {/* Navigation controls */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0 pt-1">
              <Skeleton className="hidden lg:block h-7 w-20 rounded-md" />

              <Skeleton className="h-3 w-20" />

              <div className="flex items-center gap-1">
                <Skeleton className="size-7 rounded-md" />
                <Skeleton className="size-7 rounded-md" />
              </div>
            </div>
          </div>

          {/* Video player */}
          <Skeleton className="aspect-video w-full rounded-xl sm:rounded-2xl border border-zinc-200" />

          {/* Lesson information */}
          <PlayerLessonInfoSkeleton />
        </div>
      </main>

      {/* Desktop playlist */}
      <PlayerRightSidebarSkeleton isOpen={sidebarOpen} />
    </div>
  );
}
