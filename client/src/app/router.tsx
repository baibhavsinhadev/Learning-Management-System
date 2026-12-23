import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";

const CourseDetailPage = lazy(
  () => import("@/features/courses/course-detail-page"),
);
const CoursesPage = lazy(() => import("@/features/courses/courses-page"));
const HomePage = lazy(() => import("@/features/home/home-page"));
const InstructorPanel = lazy(
  () => import("@/features/instructor/dashboard/instructor-page"),
);
const CourseEditorPage = lazy(
  () => import("@/features/instructor/editor/course-editor-page"),
);
const MyLearningPage = lazy(
  () => import("@/features/learning/my-learning-page"),
);
const CoursePlayerPage = lazy(
  () => import("@/features/player/course-player-page"),
);

export default function AppRouter() {
  return (
    <Suspense
      fallback={
        <div role="status" className="p-8 text-center">
          Loading…
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
        <Route path="/learn/:courseId" element={<CoursePlayerPage />} />
        <Route path="/my-learning" element={<MyLearningPage />} />

        <Route path="/instructor" element={<InstructorPanel />} />
        <Route path="/instructor/editor" element={<CourseEditorPage />} />

        <Route
          path="/instructor/editor/:courseId"
          element={<CourseEditorPage />}
        />
        <Route
          path="*"
          element={
            <div className="p-12 text-center">
              <h1>Page not found</h1>
              <Link to="/">Return home</Link>
            </div>
          }
        />
      </Routes>
    </Suspense>
  );
}
