import type { PublicLectureDTO } from "@/types";

import { ClockIcon, LockIcon, PlayIcon } from "lucide-react";

import { formatLectureDuration } from "@/utils/duration";

interface CourseCurriculumListProps {
  lectures: PublicLectureDTO[];
  onPreview: (lecture: PublicLectureDTO) => void;
}

export default function CourseCurriculumList({
  lectures,
  onPreview,
}: CourseCurriculumListProps) {
  return (
    <div className="space-y-2">
      {lectures.length > 0 ? (
        lectures.map((lecture, index) => (
          <div key={lecture._id} className="lecture-row">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary/5 text-xs font-medium">
                {index + 1}
              </div>

              <div className="min-w-0">
                <p>{lecture.title}</p>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-secondary/45">
                  <ClockIcon className="size-3" />

                  <span>{formatLectureDuration(lecture.durationSeconds)}</span>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              {lecture.freePreview ? (
                <button
                  type="button"
                  className="btn-preview"
                  aria-label={`Preview ${lecture.title}`}
                  onClick={() => onPreview(lecture)}
                >
                  <PlayIcon className="size-2.5" strokeWidth={2.5} />
                  Preview
                </button>
              ) : (
                <div className="flex items-center gap-1 text-xs text-secondary/45">
                  <LockIcon className="size-3" />
                  Locked
                </div>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className="text-xs text-secondary/45">No lectures uploaded yet</p>
      )}
    </div>
  );
}
