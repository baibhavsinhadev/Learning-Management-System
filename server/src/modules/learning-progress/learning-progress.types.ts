import type { Types } from "mongoose";
import type { z } from "zod";

import type { updateLectureProgressSchema } from "./validation/index.js";

export interface ILearningProgress {
  _id: Types.ObjectId;
  enrollment: Types.ObjectId;
  completedLectureIds: Types.ObjectId[];
  created_at: Date;
  updated_at: Date;
}

export interface MarkLectureCompletedInput {
  enrollmentId: string;
  lectureId: string;
}

export interface MarkLectureIncompleteInput {
  enrollmentId: string;
  lectureId: string;
}

export interface LearningProgressDTO {
  _id: string;
  enrollmentId: string;
  completedLectureIds: string[];
  created_at: string;
  updated_at: string;
}

export interface CourseProgressSummary {
  totalLectures: number;
  completedLecturesCount: number;
  progressPercentage: number;
  isCompleted: boolean;
}

export type UpdateLectureProgressBody = z.output<
  typeof updateLectureProgressSchema
>;

export interface UpdateLectureProgressInput {
  courseId: string;
  lectureId: string;
  completed: boolean;
}

export interface LectureProgressDTO {
  courseId: string;
  lectureId: string;
  completed: boolean;
  completedLectureIds: string[];
  updatedAt: string | null;
}

export interface CalculateCourseProgressInput {
  lectureIds: readonly string[];
  completedLectureIds: readonly string[];
}

export interface CalculatedCourseProgress extends CourseProgressSummary {
  remainingLecturesCount: number;
  completedLectureIds: string[];
  nextLectureId: string | null;
}

export interface CourseProgressDTO extends CalculatedCourseProgress {
  courseId: string;
  enrollmentId: string;
  updatedAt: string | null;
}
