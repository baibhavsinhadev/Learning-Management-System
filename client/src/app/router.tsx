import { Route, Routes } from "react-router-dom";

import HomePage from "@/features/home/home-page";
import CoursesPage from "@/features/courses/courses-page";
import CourseDetailPage from "@/features/courses/course-detail-page";
import CoursePlayerPage from "@/features/player/course-player-page";
import MyLearningPage from "@/features/learning/my-learning-page";

import InstructorPanel from "@/features/instructor/dashboard/instructor-page";

import CourseEditorPage from "@/features/instructor/editor/course-editor-page";

export default function AppRouter() {
  return (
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
    </Routes>
  );
}
