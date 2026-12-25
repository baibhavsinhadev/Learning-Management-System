function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`editor-skeleton ${className}`} />;
}

export default function CourseEditorSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading course editor"
      className="min-h-screen bg-white pb-20"
    >
      <output className="sr-only">Loading course editor</output>

      {/* Editor Header Skeleton */}
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-xl" />

            <div className="space-y-2">
              <Skeleton className="h-5 w-32 sm:w-44" />
              <Skeleton className="h-3 w-24 sm:w-56" />
            </div>
          </div>

          <Skeleton className="h-10 w-24 shrink-0 rounded-lg sm:w-32" />
        </div>
      </div>

      {/* Editor Content */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="max-w-3xl space-y-8 lg:col-span-2">
            {/* Course Basics Skeleton */}
            <section className="space-y-6 rounded-xl border border-zinc-200 p-5 sm:p-6">
              <div className="space-y-2">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-3 w-3/4" />
              </div>

              {/* Title */}
              <Skeleton className="h-12 w-full rounded-lg" />

              {/* Description */}
              <Skeleton className="h-36 w-full rounded-lg" />

              {/* Category and Level */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>

              {/* Price */}
              <Skeleton className="h-12 w-full rounded-lg" />
            </section>

            {/* Curriculum Skeleton */}
            <section className="space-y-5 rounded-xl border border-zinc-200 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-3 w-36 sm:w-48" />
                </div>

                <Skeleton className="h-9 w-24 shrink-0 rounded-lg sm:w-28" />
              </div>

              {/* Lecture Rows */}
              <div className="space-y-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 rounded-lg border border-zinc-200 p-3.5"
                  >
                    <Skeleton className="size-4 shrink-0" />

                    <Skeleton className="size-10 shrink-0 rounded-lg" />

                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-3/4 max-w-52" />
                      <Skeleton className="h-2.5 w-20" />
                    </div>

                    <Skeleton className="size-8 shrink-0 rounded-md" />
                    <Skeleton className="size-8 shrink-0 rounded-md" />
                  </div>
                ))}
              </div>

              {/* Add Lecture */}
              <Skeleton className="h-11 w-full rounded-lg" />
            </section>
          </div>

          {/* Thumbnail Sidebar Skeleton */}
          <aside className="editor-sidebar">
            <section className="space-y-5 rounded-xl border border-zinc-200 p-5">
              <div className="space-y-2">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-3 w-4/5" />
              </div>

              {/* Thumbnail Preview */}
              <Skeleton className="aspect-video w-full rounded-lg" />

              {/* Upload Button */}
              <Skeleton className="h-10 w-full rounded-lg" />

              {/* Upload Instructions */}
              <div className="space-y-2">
                <Skeleton className="h-2.5 w-full" />
                <Skeleton className="h-2.5 w-4/5" />
                <Skeleton className="h-2.5 w-1/2" />
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
