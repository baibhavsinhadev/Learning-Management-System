import { DUMMY_COURSES } from "@/assets/assets";
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ListVideoIcon,
  PlayIcon,
  VideoOffIcon,
} from "lucide-react";

import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import useAuth from "@/hooks/use-auth";
import CoursePlayerSkeleton from "@/features/courses/components/course-player-skeleton";
import PlayerLessonInfo from "@/features/player/components/player-lesson-info";
import PlayerRightSidebar from "@/features/player/components/player-right-sidebar";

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

export default function CoursePlayer() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, isAuthLoading } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();
  const [course, setCourse] = useState<CourseData | null>(null);
  const [currentLectureIndex, setCurrentLectureIndex] = useState(0);
  const [completedLectures, setCompletedLectures] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      setLoading(false);
      setCourse(null);
      navigate("/courses", { replace: true });
      return;
    }

    setLoading(true);
    setCourse(null);

    const fetchCourse = () => {
      const selectedCourse = DUMMY_COURSES.find(
        (course) => course._id === courseId,
      );

      if (!selectedCourse) {
        setLoading(false);
        return;
      }

      setCourse(selectedCourse);
      setLoading(false);
    };

    // Simulate an API request
    const timeout = window.setTimeout(fetchCourse, 500);

    return () => window.clearTimeout(timeout);
  }, [courseId, user, isAuthLoading, navigate]);

  const activeLecture = course?.lectures?.[currentLectureIndex];
  const totalLectures = course?.lectures?.length ?? 0;

  const handleSelectLecture = (index: number) => {
    if (!course?.lectures) return;
    setCurrentLectureIndex(index);

    const selectedId = course.lectures[index]?._id;
    if (selectedId) {
      setSearchParams({ lecture: selectedId });
    }

    setIsPlaying(true);
  };

  const handlePrevLecture = () => {
    if (course?.lectures && currentLectureIndex < course.lectures.length - 1) {
      handleSelectLecture(currentLectureIndex + 1);
    }
  };

  const handleNextLecture = () => {
    if (currentLectureIndex > 0) {
      handleSelectLecture(currentLectureIndex - 1);
    }
  };

  const handleToggleCompletion = async () => {
    if (!activeLecture) return;
  };

  if (loading || isAuthLoading) {
    return <CoursePlayerSkeleton sidebarOpen={sidebarOpen} />;
  }

  if (!course || !activeLecture) {
    return (
      <div className="player-empty-state">
        <div className="player-empty-icon">
          <VideoOffIcon className="size-7" strokeWidth={1.5} />
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-secondary">
          {!course ? "Course not found" : "Lecture not available"}
        </h1>

        <p className="mt-2 max-w-sm text-sm leading-relaxed text-secondary/60">
          {!course
            ? "The course you're looking for is unavailable or may have been removed."
            : "The lecture you're looking for is unavailable or hasn't been published yet."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/courses")}
            className="btn-cta-outline group"
          >
            <ArrowLeftIcon className="size-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
            Back to Courses
          </button>

          {course && (
            <button
              type="button"
              onClick={() => navigate(`/courses/${course._id}`)}
              className="btn-cta-primary group"
            >
              Course Details
              <ArrowUpRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white pt-5 font-urbanist antialiased select-none md:flex-row">
      <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-2 lg:hidden">
        <span className="max-w-40 truncate text-xs font-medium text-secondary/80">
          {course.title}
        </span>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-3 rounded-md border border-zinc-200 bg-white px-3 py-1.5 hover:bg-zinc-100"
        >
          <ListVideoIcon className="h-3.5 w-3.5" />

          <span className="text-xs">
            Lessons ({currentLectureIndex + 1}/{totalLectures})
          </span>
        </button>
      </div>

      <main className="h-full min-w-0 flex-1 overflow-y-auto bg-white px-4 py-6 sm:px-8 sm:py-8 xl:px-12">
        <div className="mx-auto w-full max-w-4xl 2xl:max-w-5xl">
          <div className="mb-5 flex items-center gap-1.5 text-xs tracking-wide text-secondary/65">
            <Link to="/courses" className="transition hover:text-secondary">
              Courses
            </Link>

            <span className="text-secondary/20">/</span>

            <Link
              to={`/courses?category=${course.category}`}
              className="transition hover:text-secondary"
            >
              {course.category}
            </Link>

            <span className="text-secondary/20">/</span>

            <span className="truncate font-medium text-secondary">
              {course.title}
            </span>
          </div>

          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <h1 className="text-xl leading-tight font-medium tracking-tight sm:text-2xl lg:text-3xl">
                {activeLecture.title}
              </h1>

              <p className="mt-1 truncate text-xs text-secondary/80 sm:text-sm">
                {course.instructorName}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start pt-1 sm:gap-3 sm:self-auto">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                title="Toggle curriculam playlist"
                className={`hidden items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition lg:inline-flex ${sidebarOpen ? "border-indigo-100 bg-indigo-50 text-primary" : "border-zinc-200 bg-white text-secondary/80 hover:bg-zinc-50"}`}
              >
                <ListVideoIcon className="h-3.5 w-3.5" />
                <span>Playlist</span>
              </button>

              <span className="text-[11px] font-medium tracking-wider text-secondary/80 uppercase">
                CHAPTER {currentLectureIndex + 1}/{totalLectures}
              </span>

              <div className="flex items-center gap-1">
                <button
                  className="btn-nav-prev"
                  title="Previous Lesson"
                  disabled={currentLectureIndex === 0}
                  onClick={handlePrevLecture}
                >
                  <ChevronLeftIcon className="size-4" />
                </button>

                <button
                  className="btn-nav-next"
                  title="Next Lesson"
                  disabled={currentLectureIndex === totalLectures - 1}
                  onClick={handleNextLecture}
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="relative aspect-video overflow-hidden rounded-xl border border-zinc-200 bg-secondary sm:rounded-2xl">
            {isPlaying ? (
              <video
                key={activeLecture.videoUrl}
                src={activeLecture.videoUrl}
                className="h-full w-full bg-black object-contain"
                controls
                autoPlay
              />
            ) : (
              <div
                onClick={() => setIsPlaying(true)}
                className="group relative h-full w-full cursor-pointer"
              >
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition hover:bg-black/25">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/80 bg-white/80 transition group-hover:scale-105">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white">
                      <PlayIcon className="ml-0.5 size-5 fill-primary text-primary" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <PlayerLessonInfo
            activeLecture={activeLecture}
            course={course}
            completedLectures={completedLectures}
            onToggleCompletion={handleToggleCompletion}
          />
        </div>
      </main>

      <PlayerRightSidebar
        course={course}
        currentLectureIndex={currentLectureIndex}
        completedLectures={completedLectures}
        user={user}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelectLecture={(index) => {
          handleSelectLecture(index);
          if (typeof window !== "undefined" && window.innerWidth < 1024) {
            setSidebarOpen(false);
          }
        }}
      />
    </div>
  );
}
