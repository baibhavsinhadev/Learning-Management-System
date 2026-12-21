import type { CourseDetailData } from "@/features/courses/components/course-enroll-card";

import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  SearchXIcon,
  UsersIcon,
} from "lucide-react";
import { DUMMY_COURSES } from "@/assets/assets";
import useAuth from "@/hooks/use-auth";
import CourseCurriculamList from "@/features/courses/components/course-curriculam-list";
import CourseEnrollCard from "@/features/courses/components/course-enroll-card";
import CoursePreviewModal from "@/features/courses/components/course-preview-modal";

export default function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState<CourseDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  const [previewVideo, setPreviewVideo] = useState<{
    title: string;
    url: string;
  } | null>(null);

  const isEnrolled = Boolean(
    user && course?.enrolledStudents?.includes(user._id),
  );

  useEffect(() => {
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
    const timeout = window.setTimeout(fetchCourse, 0);

    return () => window.clearTimeout(timeout);
  }, [courseId, user]);

  const handleEnroll = async () => {
    if (!user) return;
    if (isEnrolled) return navigate(`/learn/${courseId}`);

    setEnrolling(true);
    setTimeout(() => {
      setEnrolling(false);
      navigate(`/learn/${courseId}`);
    }, 1000);
  };

  if (loading) return <div>Loading...</div>;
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
    <div className="min-h-screen bg-white text-secondary pt-5">
      <div className="border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary/65 hover:text-secondary transition"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            Back to Courses
          </Link>
        </div>
      </div>

      <div className="border-b border-zinc-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-category">{course.category}</span>
                <span className="badge-level">{course.level}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-medium tracking-tight leading-tight font-urbanist">
                {course.title}
              </h1>

              <p className="text-xs sm:text-sm text-secondary/80 leading-relaxed max-w-2xl">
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
                  <BookOpenIcon className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {totalLectures} {totalLectures > 1 ? "lessons" : "lesson"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <UsersIcon className="w-3.5 h-3.5 text-primary" />
                  <span>{course.enrolledStudents?.length || 0} enrolled</span>
                </div>
              </div>

              <div className="max-w-3xl pt-15 pb-40">
                <h2 className="text-xl font-medium mb-1">
                  Curriculam & Syllabus
                </h2>

                <p className="text-xs text-secondary/65 mb-6">
                  {totalLectures} {totalLectures > 1 ? "lessons" : "lesson"}
                </p>

                <CourseCurriculamList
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
