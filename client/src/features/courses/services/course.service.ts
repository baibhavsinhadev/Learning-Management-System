import { delay } from "@/lib/mock-request";
import type { Course, EnrolledCourse } from "@/types";

import MOCK_COURSES from "@/mocks/courses.mock";
import MOCK_INSTRUCTOR_COURSES from "@/mocks/instructor.mock";

const catalog = structuredClone(MOCK_COURSES);

export const courseService = {
  async enroll(courseId: string, userId: string): Promise<void> {
    await delay(1000);
    const course = catalog.find((item) => item._id === courseId);
    if (!course) throw new Error("Course not found.");
    if (!course.enrolledStudents.includes(userId))
      course.enrolledStudents.push(userId);
  },
  async getCourses(): Promise<EnrolledCourse[]> {
    await delay();
    return structuredClone(catalog);
  },

  async getCourseById(courseId: string): Promise<Course | null> {
    await delay();
    const course = catalog.find((course) => course._id === courseId);

    return course ? structuredClone(course) : null;
  },

  async getFeaturedCourses(limit = 3): Promise<Course[]> {
    await delay();
    return structuredClone(catalog.slice(0, limit));
  },

  async getEnrolledCourses(userId: string): Promise<EnrolledCourse[]> {
    await delay();
    return structuredClone(
      catalog.filter((course) => course.enrolledStudents.includes(userId)),
    );
  },

  async getInstructorCourses(): Promise<Course[]> {
    await delay();
    return structuredClone(MOCK_INSTRUCTOR_COURSES);
  },

  async deleteCourse(courseId: string): Promise<void> {
    await delay();
    const course = MOCK_INSTRUCTOR_COURSES.find(
      (course) => course._id === courseId,
    );

    if (!course) {
      throw new Error("Course not found.");
    }
  },
};
