import type { Course, LecturePreview } from "@/types";

import { useEffect, useState } from "react";

import {
  ArrowLeftIcon,
  BookOpenIcon,
  SearchXIcon,
  UsersIcon,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { courseService } from "./services/course.service";
import useAuth from "@/hooks/use-auth";

import CourseCurriculumList from "./components/course-curriculum-list";
import CourseDetailSkeleton from "./components/course-detail-skeleton";
import CourseEnrollCard from "./components/course-enroll-card";
import CoursePreviewModal from "./components/course-preview-modal";

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  const [previewVideo, setPreviewVideo] = useState<LecturePreview | null>(null);

  const isEnrolled = Boolean(
    user && course?.enrolledStudents?.includes(user._id),
  );

  useEffect(() => {
    let isActive = true;
    const fetchCourse = async () => {
      setLoading(true);

      try {
        const data = courseId
          ? await courseService.getCourseById(courseId)
          : null;

        if (isActive) {
          setCourse(data);
        }
      } catch (error) {
        if (isActive) {
          console.error("Failed to fetch course:", error);
          setCourse(null);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    void fetchCourse();
    return () => {
      isActive = false;
    };
  }, [courseId]);

  const handleEnroll = async () => {
    if (!user || !course || enrolling) return;
    if (isEnrolled) return navigate(`/learn/${courseId}`);

    setEnrolling(true);
    try {
      await courseService.enroll(course._id, user._id);
      navigate(`/learn/${courseId}`);
    } catch {
      toast.error("Unable to enroll in course");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <CourseDetailSkeleton />;
  if (!course)
    return (
      <div className="course-empty-state">
        <div className="course-empty-icon">
          <SearchXIcon className="size-6" />
        </div>

        <h3 className="text-base font-semibold text-secondary">
          No courses found
        </h3>
      </div>
    );

  const totalLectures = course.lectures?.length ?? 0;

  return (
    <div className="min-h-screen bg-white pt-5 text-secondary">
      <div className="border-b border-zinc-100">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary/65 transition hover:text-secondary"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to Courses
          </Link>
        </div>
      </div>

      <div className="border-b border-zinc-100 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-category">{course.category}</span>
                <span className="badge-level">{course.level}</span>
              </div>

              <h1 className="font-urbanist text-2xl leading-tight font-medium tracking-tight sm:text-4xl">
                {course.title}
              </h1>

              <p className="max-w-2xl text-xs leading-relaxed text-secondary/80 sm:text-sm">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-3 text-sm text-secondary/80">
                <div>
                  <span className="font-bold">Instructor:</span>{" "}
                  <span className="text-secondary">
                    {course.instructorName}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <BookOpenIcon className="h-3.5 w-3.5 text-primary" />
                  <span>
                    {totalLectures} {totalLectures > 1 ? "lessons" : "lesson"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <UsersIcon className="h-3.5 w-3.5 text-primary" />
                  <span>{course.enrolledStudents?.length || 0} enrolled</span>
                </div>
              </div>

              <div className="max-w-3xl pt-15 pb-40">
                <h2 className="mb-1 text-xl font-medium">
                  Curriculam & Syllabus
                </h2>

                <p className="mb-6 text-xs text-secondary/65">
                  {totalLectures} {totalLectures > 1 ? "lessons" : "lesson"}
                </p>

                <CourseCurriculumList
                  courseId={course._id}
                  lectures={course.lectures}
                  isEnrolled={isEnrolled}
                  onPreview={setPreviewVideo}
                />
              </div>
            </div>

            <CourseEnrollCard
              course={course}
              isEnrolled={isEnrolled}
              enrolling={enrolling}
              onEnroll={handleEnroll}
              onPreview={setPreviewVideo}
            />
          </div>
        </div>
      </div>

      <CoursePreviewModal
        previewVideo={previewVideo}
        onClose={() => setPreviewVideo(null)}
      />
    </div>
  );
}
