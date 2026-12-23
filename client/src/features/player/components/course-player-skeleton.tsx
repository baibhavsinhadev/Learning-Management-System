import Skeleton from "@/components/ui/skeleton";
import PlayerLessonInfoSkeleton from "@/features/player/components/player-lesson-info-skeleton";
import PlayerRightSidebarSkeleton from "@/features/player/components/player-right-sidebar-skeleton";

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
      className="flex h-full w-full flex-col overflow-hidden bg-white pt-5 font-urbanist antialiased select-none lg:flex-row"
    >
      {/* Mobile header */}
      <div
        aria-hidden="true"
        className="flex shrink-0 items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-2 lg:hidden"
      >
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-7 w-28 rounded-md" />
      </div>

      {/* Main player */}
      <main
        aria-hidden="true"
        className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-white px-4 py-6 sm:px-8 sm:py-8 xl:px-12"
      >
        <div className="mx-auto w-full max-w-4xl 2xl:max-w-5xl">
          {/* Breadcrumbs */}
          <div className="mb-5 flex items-center gap-1.5">
            <Skeleton className="h-3 w-12" />

            <span className="text-xs text-secondary/20">/</span>

            <Skeleton className="h-3 w-16" />

            <span className="text-xs text-secondary/20">/</span>

            <Skeleton className="h-3 w-32 max-w-full" />
          </div>

          {/* Lecture heading */}
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-6 w-[90%] max-w-96 sm:h-8 lg:h-9" />
              <Skeleton className="h-3 w-28" />
            </div>

            {/* Navigation controls */}
            <div className="flex shrink-0 items-center gap-2 pt-1 sm:gap-3">
              <Skeleton className="hidden h-7 w-20 rounded-md lg:block" />

              <Skeleton className="h-3 w-20" />

              <div className="flex items-center gap-1">
                <Skeleton className="size-7 rounded-md" />
                <Skeleton className="size-7 rounded-md" />
              </div>
            </div>
          </div>

          {/* Video player */}
          <Skeleton className="aspect-video w-full rounded-xl border border-zinc-200 sm:rounded-2xl" />

          {/* Lesson information */}
          <PlayerLessonInfoSkeleton />
        </div>
      </main>

      {/* Desktop playlist */}
      <PlayerRightSidebarSkeleton isOpen={sidebarOpen} />
    </div>
  );
}
