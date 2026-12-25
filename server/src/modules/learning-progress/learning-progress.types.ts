import type { Types } from "mongoose";
import type { z } from "zod";

import type { updateLectureProgressSchema } from "./validation/index.js";

import type {
  COURSE_PROGRESS_STATUSES,
  COURSE_COMPLETION_TRANSITIONS,
} from "./learning-progress.constants.js";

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
  completionTransition: CourseCompletionTransition;
  progress: CourseProgressDTO;
}

export interface CalculateCourseProgressInput {
  lectureIds: readonly string[];
  completedLectureIds: readonly string[];
}

export interface CalculatedCourseProgress extends CourseProgressSummary {
  status: CourseProgressStatus;
  remainingLecturesCount: number;
  completedLectureIds: string[];
  nextLectureId: string | null;
}

export interface CourseProgressDTO extends CalculatedCourseProgress {
  courseId: string;
  enrollmentId: string;
  updatedAt: string | null;
}

export type CourseProgressStatus =
  (typeof COURSE_PROGRESS_STATUSES)[keyof typeof COURSE_PROGRESS_STATUSES];

export type CourseCompletionTransition =
  (typeof COURSE_COMPLETION_TRANSITIONS)[keyof typeof COURSE_COMPLETION_TRANSITIONS];

export interface LearningProgressMutationResult {
  before: ILearningProgress | null;
  after: ILearningProgress | null;
}
