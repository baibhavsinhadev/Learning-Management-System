import {
  CheckIcon,
  ChevronRightIcon,
  LockIcon,
  TrophyIcon,
  XIcon,
} from "lucide-react";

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

interface PlayerRightSidebarProps {
  course: CourseData;
  currentLectureIndex: number;
  completedLectures: string[];
  user: any;
  isOpen?: boolean;
  onSelectLecture: (index: number) => void;
  onClose?: () => void;
}

export default function PlayerRightSidebar({
  course,
  currentLectureIndex,
  completedLectures,
  user,
  isOpen = true,
  onSelectLecture,
  onClose,
}: PlayerRightSidebarProps) {
  const totalLectures = course?.lectures?.length ?? 0;
  const completedCount = completedLectures.length;

  const renderPlaylist = () => (
    <>
      <h2 className="mb-6 text-sm leading-snug font-medium">{course.title}</h2>

      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-secondary/80">
          {completedCount} / {totalLectures} - completed
        </span>

        <TrophyIcon className="size-4 text-primary" />
      </div>

      <div
        className="mb-5 grid gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${totalLectures}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: totalLectures }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all ${i < completedCount ? "bg-primary" : "bg-secondary/5"}`}
          />
        ))}
      </div>

      <div className="space-y-1">
        {course.lectures.map((lecture, index) => {
          const isCompleted = completedLectures.includes(lecture._id);
          const isActive = index === currentLectureIndex;
          const isLocked = !isCompleted && !isActive && !lecture.freePreview;

          return (
            <button
              key={lecture._id}
              onClick={() => onSelectLecture(index)}
              className={`group flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 text-left transition ${isActive ? "bg-indigo-50/70 font-medium" : "hover:bg-zinc-50"}`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition ${isActive ? "border-2 border-primary bg-white text-primary" : "border border-zinc-300 text-secondary/45"}`}
                >
                  {index + 1}
                </div>

                <div className="min-w-0">
                  <p
                    className={`truncate text-xs transition ${isActive ? "font-semibold text-primary" : isCompleted ? "text-secondary" : "text-secondary/80"}`}
                  >
                    {lecture.title}
                  </p>

                  {lecture.duration && (
                    <p className="mt-0.5 text-[10px] text-secondary/45">
                      {lecture.duration}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {isCompleted && (
                  <CheckIcon className="h-3.5 w-3.5 text-primary" />
                )}

                {isLocked && (
                  <LockIcon className="h-3.5 w-3.5 text-secondary/45" />
                )}

                <ChevronRightIcon
                  className={`h-3.5 w-3.5 transition ${isActive ? "text-primary" : "text-secondary/20 group-hover:text-secondary/65"}`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`player-sidebar-desktop ${
          isOpen ? "player-sidebar-desktop-open" : ""
        }`}
        inert={!isOpen}
        aria-hidden={!isOpen}
      >
        <div className="player-sidebar-desktop-content">{renderPlaylist()}</div>
      </aside>

      {/* Mobile sidebar */}
      <div
        className={`player-sidebar-mobile ${
          isOpen ? "player-sidebar-mobile-open" : ""
        }`}
        inert={!isOpen}
        aria-hidden={!isOpen}
      >
        {/* Backdrop */}
        <div className="player-sidebar-backdrop" onClick={onClose} />

        <div className="player-sidebar-mobile-overlay">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3">
            <span className="text-xs font-semibold tracking-wider uppercase">
              Curriculum Playlist
            </span>

            <button
              type="button"
              onClick={onClose}
              className="btn-nav-icon"
              aria-label="Close playlist"
            >
              <XIcon className="size-5" />
            </button>
          </div>

          {renderPlaylist()}
        </div>
      </div>
    </>
  );
}
