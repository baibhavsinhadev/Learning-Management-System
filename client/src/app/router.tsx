import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";

import RequireAuth from "@/components/common/require-auth";
import PageLoader from "@/components/common/page-loader";

// Public Pages
const HomePage = lazy(() => import("@/features/home/home-page"));
const CoursesPage = lazy(() => import("@/features/courses/courses-page"));

const CourseDetailPage = lazy(
  () => import("@/features/courses/course-detail-page"),
);

// Learning Pages
const MyLearningPage = lazy(
  () => import("@/features/learning/my-learning-page"),
);

const CoursePlayerPage = lazy(
  () => import("@/features/player/course-player-page"),
);

// Instructor Pages
const InstructorPanel = lazy(
  () => import("@/features/instructor/dashboard/instructor-page"),
);

const CourseEditorPage = lazy(
  () => import("@/features/instructor/editor/course-editor-page"),
);

export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader fullscreen />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />

        <Route path="/courses" element={<CoursesPage />} />

        <Route path="/courses/:courseId" element={<CourseDetailPage />} />

        {/* Protected Learning Routes */}
        <Route
          path="/learn/:courseId"
          element={
            <RequireAuth>
              <CoursePlayerPage />
            </RequireAuth>
          }
        />

        <Route
          path="/my-learning"
          element={
            <RequireAuth>
              <MyLearningPage />
            </RequireAuth>
          }
        />

        {/* Protected Instructor Routes */}
        <Route
          path="/instructor"
          element={
            <RequireAuth instructor>
              <InstructorPanel />
            </RequireAuth>
          }
        />

        <Route
          path="/instructor/editor"
          element={
            <RequireAuth instructor>
              <CourseEditorPage />
            </RequireAuth>
          }
        />

        <Route
          path="/instructor/editor/:courseId"
          element={
            <RequireAuth instructor>
              <CourseEditorPage />
            </RequireAuth>
          }
        />

        {/* Not Found */}
        <Route
          path="*"
          element={
            <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
              <span className="text-7xl font-bold text-primary">404</span>

              <h1 className="text-2xl font-semibold text-secondary">
                Page not found
              </h1>

              <p className="text-sm text-zinc-500">
                The page you are looking for does not exist.
              </p>

              <Link
                to="/"
                className="rounded-full bg-primary px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-primary/90"
              >
                Return home
              </Link>
            </div>
          }
        />
      </Routes>
    </Suspense>
  );
}
