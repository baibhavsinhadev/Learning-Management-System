export interface CourseProgress {
  completedLectures: string[];
  isCompleted: boolean;
  percentage: number;
}

export interface CourseProgressSummary {
  progressPercentage: number;
  completedLecturesCount: number;
  isCompleted: boolean;
}
