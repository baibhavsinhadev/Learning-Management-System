import Skeleton from "@/components/ui/skeleton";

export default function StatCardSkeleton() {
  return (
    <div aria-hidden="true" className="instructor-stat-skeleton">
      <div className="flex items-center gap-3">
        {/* Icon */}
        <Skeleton className="size-9 shrink-0 rounded-lg" />

        {/* Label */}
        <Skeleton className="h-3 w-24" />
      </div>

      {/* Stat value */}
      <Skeleton className="h-7 w-14 mt-4 mb-2" />

      {/* Description */}
      <Skeleton className="h-2.5 w-28" />
    </div>
  );
}
