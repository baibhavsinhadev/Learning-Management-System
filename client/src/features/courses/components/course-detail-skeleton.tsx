import Skeleton from "@/components/ui/skeleton";

export default function CourseDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white pt-5" aria-busy="true">
      <output className="sr-only">Loading course details</output>

      <div aria-hidden="true">
        {/* Back navigation */}
        <div className="border-b border-zinc-100">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1.5">
              <Skeleton className="size-3.5" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </div>

        <div className="border-b border-zinc-100 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
              {/* Course information */}
              <div className="space-y-3 lg:col-span-2">
                {/* Category and level */}
                <div className="flex items-center gap-2">
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>

                {/* Course title */}
                <div className="space-y-2">
                  <Skeleton className="h-7 w-[90%] sm:h-10" />
                  <Skeleton className="h-7 w-[60%] sm:h-10" />
                </div>

                {/* Description */}
                <div className="max-w-2xl space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-[95%]" />
                  <Skeleton className="h-3 w-[75%]" />
                </div>

                {/* Course metadata */}
                <div className="flex flex-wrap items-center gap-6 pt-3">
                  <Skeleton className="h-4 w-40" />

                  <div className="flex items-center gap-1.5">
                    <Skeleton className="size-3.5" />
                    <Skeleton className="h-3 w-16" />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Skeleton className="size-3.5" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>

                {/* Curriculum */}
                <div className="max-w-3xl pt-15 pb-40">
                  <Skeleton className="mb-2 h-6 w-52" />
                  <Skeleton className="mb-6 h-3 w-16" />

                  <div className="space-y-2">
                    {Array.from({ length: 5 }, (_, index) => (
                      <div
                        key={index}
                        className="lecture-row pointer-events-none"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <Skeleton className="size-6 shrink-0 rounded-full" />

                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4 max-w-64" />

                            <div className="flex items-center gap-1.5">
                              <Skeleton className="size-3" />
                              <Skeleton className="h-2.5 w-12" />
                            </div>
                          </div>
                        </div>

                        <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Enrollment card */}
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
                {/* Thumbnail */}
                <Skeleton className="aspect-video w-full rounded-none" />

                <div className="p-6">
                  {/* Price */}
                  <Skeleton className="h-7 w-20" />

                  {/* Enrollment button */}
                  <Skeleton className="my-4 h-9 w-full rounded-full" />

                  {/* Course features */}
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 5 }, (_, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Skeleton className="size-3.5 shrink-0" />

                        <Skeleton
                          className="h-3"
                          style={{ width: `${80 - index * 7}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
