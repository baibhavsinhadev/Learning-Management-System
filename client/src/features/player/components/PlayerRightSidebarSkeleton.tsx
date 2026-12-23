import Skeleton from "@/components/ui/skeleton";

interface PlayerRightSidebarSkeletonProps {
  isOpen?: boolean;
}

export default function PlayerRightSidebarSkeleton({
  isOpen = true,
}: PlayerRightSidebarSkeletonProps) {
  return (
    <aside
      aria-hidden="true"
      className={`player-sidebar-desktop ${
        isOpen ? "player-sidebar-desktop-open" : ""
      }`}
    >
      <div className="player-sidebar-desktop-content">
        {/* Course title */}
        <div className="mb-6 space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>

        {/* Completion information */}
        <div className="mb-3 flex items-center justify-between">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="size-4" />
        </div>

        {/* Segmented progress bar */}
        <div className="mb-5 grid grid-cols-8 gap-1.5">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-1.5 rounded-full" />
          ))}
        </div>

        {/* Playlist */}
        <div className="space-y-1">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3 px-2.5 py-2.5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <Skeleton className="size-6 shrink-0 rounded-full" />

                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton
                    className={`h-3 ${index % 2 === 0 ? "w-full" : "w-3/4"}`}
                  />

                  <Skeleton className="h-2.5 w-10" />
                </div>
              </div>

              <Skeleton className="size-3.5 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
