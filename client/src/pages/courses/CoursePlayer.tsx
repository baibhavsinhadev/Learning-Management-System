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
import PlayerLessonInfo from "@/features/player/components/PlayerLessonInfo";
import PlayerRightSidebar from "@/features/player/components/PlayerRightSidebar";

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

        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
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
    <div className="h-full w-full bg-white flex flex-col md:flex-row antialiased font-urbanist select-none overflow-hidden pt-5">
      <div className="lg:hidden flex items-center justify-between px-4 py-2 border-b border-zinc-200 bg-zinc-50 shrink-0">
        <span className="text-xs font-medium text-secondary/80 truncate max-w-40">
          {course.title}
        </span>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-3 px-3 py-1.5 border border-zinc-200 rounded-md bg-white hover:bg-zinc-100"
        >
          <ListVideoIcon className="w-3.5 h-3.5" />

          <span className="text-xs">
            Lessons ({currentLectureIndex + 1}/{totalLectures})
          </span>
        </button>
      </div>

      <main className="flex-1 h-full min-w-0 overflow-y-auto px-4 sm:px-8 xl:px-12 py-6 sm:py-8 bg-white">
        <div className="max-w-4xl 2xl:max-w-5xl mx-auto w-full">
          <div className="flex items-center gap-1.5 text-xs text-secondary/65 tracking-wide mb-5">
            <Link to="/courses" className="hover:text-secondary transition">
              Courses
            </Link>

            <span className="text-secondary/20">/</span>

            <Link
              to={`/courses?category=${course.category}`}
              className="hover:text-secondary transition"
            >
              {course.category}
            </Link>

            <span className="text-secondary/20">/</span>

            <span className="text-secondary font-medium truncate">
              {course.title}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-medium tracking-tight leading-tight">
                {activeLecture.title}
              </h1>

              <p className="text-xs sm:text-sm text-secondary/80 mt-1 truncate">
                {course.instructorName}
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0 pt-1 self-start sm:self-auto">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                title="Toggle curriculam playlist"
                className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition ${sidebarOpen ? "bg-indigo-50 border-indigo-100 text-primary" : "bg-white border-zinc-200 text-secondary/80 hover:bg-zinc-50"}`}
              >
                <ListVideoIcon className="w-3.5 h-3.5" />
                <span>Playlist</span>
              </button>

              <span className="text-[11px] font-medium text-secondary/80 uppercase tracking-wider">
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

          <div className="relative aspect-video rounded-xl sm:rounded-2xl overflow-hidden bg-secondary border border-zinc-200">
            {isPlaying ? (
              <video
                key={activeLecture.videoUrl}
                src={activeLecture.videoUrl}
                className="w-full h-full object-contain bg-black"
                controls
                autoPlay
              />
            ) : (
              <div
                onClick={() => setIsPlaying(true)}
                className="relative w-full h-full cursor-pointer group"
              >
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-0 flex items-center justify-center bg-black/15 hover:bg-black/25 transition">
                  <div className="w-16 h-16 rounded-full bg-white/80 flex items-center justify-center border border-white/80 group-hover:scale-105 transition">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
                      <PlayIcon className="size-5 fill-primary text-primary ml-0.5" />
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
