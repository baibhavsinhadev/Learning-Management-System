import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DUMMY_COURSES } from "@/assets/assets";
import { toast } from "sonner";
import { BookOpenIcon, PlusIcon, UsersIcon, VideoIcon } from "lucide-react";
import useAuth from "@/hooks/use-auth";
import StatCardSkeleton from "@/features/instructor/components/stat-card-skeleton";
import StatCard from "@/features/instructor/components/stat-card";
import CourseItemRowSkeleton from "@/features/instructor/components/course-item-row-skeleton";
import CourseItemRow from "@/features/instructor/components/course-item-row";
import InstructorEmptyState from "@/features/instructor/components/instructor-empty-state";
import ConfirmDialog from "@/components/ui/confirm-dialog";

export interface LectureData {
  _id?: string;
  title: string;
  videoUrl: string;
  duration?: string;
  freePreview?: boolean;
}

export interface InstructorCourseData {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  price: number;
  thumbnail: string;
  enrolledStudents: string[];
  createdAt: string;
  lectures: LectureData[];
}

export default function InstructorPanel() {
  const { user, isAuthLoading } = useAuth();

  const [courses, setCourses] = useState<InstructorCourseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [courseToDelete, setCourseToDelete] =
    useState<InstructorCourseData | null>(null);

  const isPageLoading = loading || isAuthLoading;

  const navigate = useNavigate();

  const fetchInstructorCourses = async () => {
    setTimeout(() => {
      setCourses(DUMMY_COURSES as any);
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user || (user.role !== "instructor" && user.role !== "admin")) {
      setLoading(false);
      setCourses([]);

      navigate("/", { replace: true });

      if (!user) {
        toast.info("Sign in required", {
          id: "instructor-auth-required",
          description: "Please sign in to access the instructor dashboard.",
        });
      } else {
        toast.warning("Access restricted", {
          id: "instructor-access-restricted",
          description:
            "You need an instructor account or administrator privileges to access this dashboard.",
        });
      }

      return;
    }

    setLoading(true);

    const timeout = window.setTimeout(() => {
      setCourses(DUMMY_COURSES as InstructorCourseData[]);
      setLoading(false);
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [user, isAuthLoading, navigate]);

  const totalStudents = courses.reduce(
    (acc, course) => acc + (course.enrolledStudents?.length || 0),
    0,
  );

  const totalLecturesCount = courses.reduce(
    (acc, course) => acc + (course.lectures?.length || 0),
    0,
  );

  const stats = [
    {
      icon: <BookOpenIcon className="h-4 w-4" />,
      label: "Courses",
      value: courses.length,
      description: "Courses Authored",
    },
    {
      icon: <UsersIcon className="h-4 w-4" />,
      label: "Students",
      value: totalStudents,
      description: "Total Enrollments",
    },
    {
      icon: <VideoIcon className="h-4 w-4" />,
      label: "Video Lessons",
      value: totalLecturesCount,
      description: "Published Lessons",
    },
  ];

  const handleDelete = (courseId: string) => {
    const selectedCourse = courses.find((course) => course._id === courseId);
    if (!selectedCourse) return;
    setCourseToDelete(selectedCourse);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) return;
    setCourseToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete || isDeleting) return;

    const { _id, title } = courseToDelete;

    setIsDeleting(true);

    try {
      // Simulate API request
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setCourses((prev) => prev.filter((course) => course._id !== _id));
      setCourseToDelete(null);

      toast.success("Course deleted", {
        description: `"${title}" has been removed successfully.`,
      });
    } catch {
      toast.error("Unable to delete course", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight text-secondary">
              Instructor Panel
            </h1>

            <p className="mt-1.5 text-sm text-secondary/65">
              Create courses, manage & track your students
            </p>
          </div>

          <Link to="/instructor/editor" className="btn-create-course">
            <PlusIcon className="h-4 w-4" />
            Create New Course
          </Link>
        </div>

        <div
          className="mb-8 flex gap-4 max-md:flex-wrap"
          aria-busy={isPageLoading}
        >
          {isPageLoading
            ? Array.from({ length: 3 }, (_, index) => (
                <StatCardSkeleton key={index} />
              ))
            : stats.map(({ icon, label, value, description }) => (
                <StatCard
                  key={label}
                  icon={icon}
                  label={label}
                  value={value}
                  description={description}
                />
              ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-zinc-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-medium">Your Courses</h2>

              <p className="mt-0.5 text-xs text-secondary/65">
                Manage your published and draft courses
              </p>
            </div>
          </div>

          {isPageLoading ? (
            <div
              role="status"
              aria-label="Loading your courses"
              className="divide-y divide-zinc-100"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <CourseItemRowSkeleton key={index} />
              ))}
            </div>
          ) : courses.length > 0 ? (
            <div className="divide-y divide-zinc-100">
              {courses.map((course) => (
                <CourseItemRow
                  key={course._id}
                  course={course}
                  onDeleteCourse={handleDelete}
                />
              ))}
            </div>
          ) : (
            <InstructorEmptyState />
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(courseToDelete)}
        title="Delete course?"
        description="Are you sure you want to delete this course? This action cannot be undone."
        itemName={courseToDelete?.title}
        itemLabel="Course to delete"
        confirmLabel="Delete Course"
        holdDuration={1500}
        isLoading={isDeleting}
        onClose={closeDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
