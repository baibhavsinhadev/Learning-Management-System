import type { Lecture } from "./course-enroll-card";
import { ClockIcon, LockIcon, PlayIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface CourseCurriculamListProps {
  courseId: string;
  lectures: Lecture[];
  isEnrolled: boolean;
  onPreview: (video: { title: string; url: string }) => void;
}

export default function CourseCurriculamList({
  courseId,
  lectures,
  isEnrolled,
  onPreview,
}: CourseCurriculamListProps) {
  return (
    <div className="space-y-2">
      {lectures && lectures.length > 0 ? (
        lectures.map((lecture, index) => (
          <div key={lecture._id} className="lecture-row">
            <div className="flex items-center gap-3">
              <div className="flex size-6 items-center justify-center rounded-full bg-secondary/5 text-xs font-medium">
                {index + 1}
              </div>

              <div>
                <p>{lecture.title}</p>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-secondary/45">
                  <ClockIcon className="size-3" />
                  <span>{lecture.duration || "5 mins"}</span>
                </div>
              </div>
            </div>

            <div>
              {lecture.freePreview ? (
                <button
                  className="btn-preview"
                  onClick={() =>
                    onPreview({ title: lecture.title, url: lecture.videoUrl })
                  }
                >
                  <PlayIcon className="size-2.5" strokeWidth={2.5} /> Preview
                </button>
              ) : isEnrolled ? (
                <Link
                  to={`/learn/${courseId}?lecture=${lecture._id}`}
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <PlayIcon className="size-2.5" strokeWidth={2.5} /> Play
                </Link>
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
