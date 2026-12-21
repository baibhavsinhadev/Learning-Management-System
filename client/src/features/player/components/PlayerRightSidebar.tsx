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
      <h2 className="text-sm font-medium leading-snug mb-6">{course.title}</h2>

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-secondary/80">
          {completedCount} / {totalLectures} - completed
        </span>

        <TrophyIcon className="size-4 text-primary" />
      </div>

      <div
        className="grid gap-1.5 mb-5"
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
              className={`w-full text-left py-2.5 px-2.5 rounded-lg flex items-center justify-between gap-3 group transition ${isActive ? "bg-indigo-50/70 font-medium" : "hover:bg-zinc-50"}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`size-6 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 transition ${isActive ? "border-2 border-primary text-primary bg-white" : "border border-zinc-300 text-secondary/45"}`}
                >
                  {index + 1}
                </div>

                <div className="min-w-0">
                  <p
                    className={`text-xs transition truncate ${isActive ? "text-primary font-semibold" : isCompleted ? "text-secondary" : "text-secondary/80"}`}
                  >
                    {lecture.title}
                  </p>

                  {lecture.duration && (
                    <p className="text-[10px] text-secondary/45 mt-0.5">
                      {lecture.duration}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-1.5 shrink-0 items-center">
                {isCompleted && (
                  <CheckIcon className="w-3.5 h-3.5 text-primary" />
                )}

                {isLocked && (
                  <LockIcon className="w-3.5 h-3.5 text-secondary/45" />
                )}

                <ChevronRightIcon
                  className={`w-3.5 h-3.5 transition ${isActive ? "text-primary" : "text-secondary/20 group-hover:text-secondary/65"}`}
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
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-100">
            <span className="text-xs font-semibold uppercase tracking-wider">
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
