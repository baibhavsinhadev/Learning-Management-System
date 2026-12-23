import { Route, Routes } from "react-router-dom";
import {
  CourseDetailPage,
  CourseEditorPage,
  CoursePlayerPage,
  CoursesPage,
  HomePage,
  InstructorPanel,
  MyLearningPage,
} from "@/features/page";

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
