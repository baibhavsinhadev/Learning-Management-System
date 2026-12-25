import { ImageIcon, VideoIcon, PlayCircleIcon } from "lucide-react";

import type { InstructorCourseDetailDTO } from "@/types";

import { formatLectureDuration } from "@/utils/duration";

interface EditorMediaOverviewProps {
  course?: InstructorCourseDetailDTO;
}

export function EditorThumbnailOverview({ course }: EditorMediaOverviewProps) {
  return (
    <section className="space-y-4">
      <h2 className="font-medium">Course Thumbnail</h2>

      <div className="overflow-hidden rounded-xl border border-zinc-200">
        {course?.thumbnail ? (
          <img
            src={course.thumbnail}
            alt="Course thumbnail"
            className="aspect-video w-full object-cover"
          />
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center gap-3 bg-zinc-50">
            <ImageIcon className="size-8 text-secondary/25" />

            <p className="text-xs text-secondary/50">No thumbnail uploaded</p>
          </div>
        )}
      </div>

      <p className="text-xs text-secondary/50">
        {course
          ? "Thumbnail management is not available yet."
          : "Save your course as a draft before adding a thumbnail."}
      </p>
    </section>
  );
}

export function EditorCurriculumOverview({ course }: EditorMediaOverviewProps) {
  const lectures = course?.lectures ?? [];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-medium">Course Curriculum</h2>

        <p className="mt-1 text-xs text-secondary/50">
          {lectures.length} lessons
        </p>
      </div>

      {lectures.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-200 px-5 py-10 text-center">
          <VideoIcon className="size-7 text-secondary/25" />

          <p className="text-sm font-medium">No lectures yet</p>

          <p className="text-xs text-secondary/50">
            {course
              ? "Curriculum management is not available yet."
              : "Save your course as a draft before adding lectures."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200">
          {lectures.map((lecture, index) => (
            <div key={lecture._id} className="flex items-center gap-3 p-4">
              <span className="text-xs text-secondary/45">{index + 1}</span>

              <PlayCircleIcon className="size-5 shrink-0 text-primary" />

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">{lecture.title}</p>

                <p className="mt-1 text-[11px] text-secondary/50">
                  {formatLectureDuration(lecture.durationSeconds)}
                </p>
              </div>

              {lecture.freePreview && (
                <span className="rounded-full bg-primary/5 px-2 py-1 text-[10px] text-primary">
                  Free preview
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
