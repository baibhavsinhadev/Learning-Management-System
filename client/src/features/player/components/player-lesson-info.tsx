import { CheckCircle2Icon, CheckIcon } from "lucide-react";

interface Lecture {
  _id: string;
  title: string;
  videoUrl: string;
  duration?: string;
  freePreview?: boolean;
}

interface CourseData {
  _id: string;
  title: string;
  description: string;
  category: string;
  thumbnail: string;
  instructorName: string;
  lectures: Lecture[];
}

interface PlayerLessonInfoProps {
  activeLecture: Lecture;
  course: CourseData;
  completedLectures: string[];
  onToggleCompletion: () => void;
}

export default function PlayerLessonInfo({
  activeLecture,
  course,
  completedLectures,
  onToggleCompletion,
}: PlayerLessonInfoProps) {
  const isCompleted = completedLectures.includes(activeLecture._id);
  return (
    <div className="mt-6 border-t border-zinc-200 pt-6">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="mt-0.5 text-lg font-medium">{activeLecture.title}</h2>

          {activeLecture.duration && (
            <p className="mt-0.5 text-xs text-secondary/65">
              Duration: {activeLecture.duration}
            </p>
          )}
        </div>

        <button
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${isCompleted ? "border border-indigo-100 bg-indigo-50 text-primary" : "bg-primary text-white"}`}
          onClick={onToggleCompletion}
        >
          {isCompleted ? (
            <>
              <CheckCircle2Icon className="size-3.5 text-primary" />
              Completed
            </>
          ) : (
            <>
              <CheckIcon className="size-3.5" />
              Mark as completed
            </>
          )}
        </button>
      </div>

      <div className="max-w-xl py-6">
        <h3 className="text-xs font-semibold tracking-wider uppercase">
          About this Course
        </h3>

        <p className="text-xs leading-relaxed text-secondary/80 sm:text-sm">
          {course.description}
        </p>
      </div>
    </div>
  );
}
