import { Route, Routes } from "react-router-dom";
import {
  CourseDetail,
  CourseEditor,
  CoursePlayer,
  Courses,
  Home,
  InstructorPanel,
  MyLearning,
} from "@/pages/page";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/courses" element={<Courses />} />
      <Route path="/courses/:courseId" element={<CourseDetail />} />
      <Route path="/learn/:courseId" element={<CoursePlayer />} />
      <Route path="/my-learning" element={<MyLearning />} />

      <Route path="/instructor" element={<InstructorPanel />} />
      <Route path="/instructor/editor" element={<CourseEditor />} />
      <Route path="/instructor/editor/:courseId" element={<CourseEditor />} />
    </Routes>
  );
}
