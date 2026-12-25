import type { Types } from "mongoose";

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
