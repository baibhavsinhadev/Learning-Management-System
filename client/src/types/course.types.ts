import type { Lecture, LectureDraft } from "./lecture.types";
import type { CourseProgressSummary } from "./progress.types";

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Course {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  price: number;
  thumbnail: string;

  instructor: string;
  instructorName: string;

  lectures: Lecture[];
  enrolledStudents: string[];

  createdAt: string;
  updatedAt: string;
}

export interface EnrolledCourse extends Course, CourseProgressSummary {}

export type CourseFormValues = Pick<
  Course,
  "title" | "description" | "category" | "level" | "price" | "thumbnail"
>;

export interface CoursePayload extends CourseFormValues {
  lectures: LectureDraft[];
}
