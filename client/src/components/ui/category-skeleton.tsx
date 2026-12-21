import Skeleton from "@/components/ui/skeleton";

export default function CategorySkeleton() {
  return (
    <div className="course-category-skeleton" aria-hidden="true">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="size-5 rounded-md" />
    </div>
  );
}
