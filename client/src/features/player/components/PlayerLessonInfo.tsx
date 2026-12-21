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
    <div className="mt-6 pt-6 border-t border-zinc-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
        <div>
          <h2 className="text-lg font-medium mt-0.5">{activeLecture.title}</h2>

          {activeLecture.duration && (
            <p className="text-xs text-secondary/65 mt-0.5">
              Duration: {activeLecture.duration}
            </p>
          )}
        </div>

        <button
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition shrink-0 ${isCompleted ? "bg-indigo-50 text-primary border border-indigo-100" : "bg-primary text-white"}`}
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

      <div className="py-6 max-w-xl"  >
        <h3 className="text-xs font-semibold uppercase tracking-wider">
          About this Course
        </h3>

        <p className="text-xs sm:text-sm text-secondary/80 leading-relaxed">
          {course.description}
        </p>
      </div>
    </div>
  );
}
