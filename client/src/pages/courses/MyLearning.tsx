import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpenIcon,
  CheckCircleIcon,
  PlayCircleIcon,
  TrophyIcon,
} from "lucide-react";
import { DUMMY_COURSES } from "@/assets/assets";
import useAuth from "@/hooks/use-auth";
import Skeleton from "@/components/ui/skeleton";
import MyLearningCardSkeleton from "@/features/my-learning/components/my-learning-card-skeleton";
import MyLearningEmptyState from "@/features/my-learning/components/my-learning-empty-state";

interface EnrolledCourse {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  thumbnail: string;
  instructorName: string;
  lectures: any[];
  progressPercentage: number;
  completedLecturesCount: number;
  isCompleted: boolean;
}

export default function MyLearning() {
  const { user, isAuthLoading, openAuthModal } = useAuth();

  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      setLoading(false);
      setCourses([]);
      return;
    }

    const fetchEnrolled = async () => {
      setTimeout(() => {
        setCourses(DUMMY_COURSES as any);
        setLoading(false);
      }, 500);
    };

    fetchEnrolled();
  }, [user, isAuthLoading, navigate]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <BookOpenIcon className="w-10 h-10 text-primary mx-auto mb-3" />
        <h2 className="text-xl font-medium mb-2">My Learning</h2>

        <p className="text-xs text-secondary/65 mb-6">
          Please sign in to access your enrolled courses and view your learning
          progress.
        </p>

        <button onClick={() => openAuthModal()} className="btn-cta-primary">
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl min-h-screen mx-auto px-4 sm:px-6 lg:px-8 bg-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 py-10 border-b border-zinc-100">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-secondary">
            My Courses & Learning
          </h1>

          <p className="mt-1.5 text-sm text-secondary/65">
            Manage and track your learning progress
          </p>
        </div>

        <div className="flex items-center gap-2">
          {loading ? (
            <Skeleton className="h-4 w-28" />
          ) : (
            <span className="text-sm text-secondary/80">
              {courses.length} enrolled{" "}
              {courses.length === 1 ? "course" : "courses"}
            </span>
          )}
        </div>
      </div>

      {loading ? (
        <div
          role="status"
          aria-label="Loading enrolled courses"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <MyLearningCardSkeleton key={index} />
          ))}
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => {
            const isCompleted = Boolean(
              course.isCompleted ||
              (course.lectures?.length > 0 &&
                course.completedLecturesCount >= course.lectures.length) ||
              course.progressPercentage === 100,
            );

            return (
              <Link
                to={`/learn/${course._id}`}
                key={course._id}
                className="my-learning-card"
              >
                <div>
                  <div className="relative aspect-video w-full overflow-hidden bg-secondary/5">
                    <img
                      src={course.thumbnail}
                      alt={`${course.title} thumbnail`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />

                    {isCompleted && (
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-primary text-[10px] font-semibold flex items-center gap-1">
                        <TrophyIcon className="size-3" />
                        Completed
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                      {course.category}
                    </span>

                    <h3 className="font-semibold text-sm mt-1 mb-2 line-clamp-2">
                      {course.title}
                    </h3>

                    <p className="text-xs text-secondary/45 mb-4">
                      {course.instructorName}
                    </p>

                    <div className="space-y-1.5 mb-2">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Progress</span>

                        <span className="text-primary">
                          {course.progressPercentage}%
                        </span>
                      </div>

                      <div className="w-full h-1.5 bg-secondary/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${course.progressPercentage}%` }}
                        />
                      </div>

                      <div className="text-[11px] text-secondary/45">
                        {course.completedLecturesCount} of{" "}
                        {course.lectures.length} lessons completed
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 mt-auto">
                  <button
                    className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition ${isCompleted ? "bg-indigo-50 text-primary border border-indigo-200 hover:bg-indigo-100" : "bg-primary text-white"}`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircleIcon className="size-4 text-primary" />
                        Completed
                      </>
                    ) : (
                      <>
                        <PlayCircleIcon className="size-4" />
                        Resume Learning
                      </>
                    )}
                  </button>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <MyLearningEmptyState />
      )}
    </div>
  );
}
