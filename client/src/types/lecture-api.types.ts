export interface PublicLectureDTO {
  _id: string;
  title: string;
  durationSeconds: number;
  freePreview: boolean;
}

export interface InstructorLectureDTO extends PublicLectureDTO {
  hasVideo: boolean;
}

export interface LectureMutationResult {
  lectures: InstructorLectureDTO[];
  lectureCount: number;
  totalDurationSeconds: number;
}

export interface DeleteLectureResult extends LectureMutationResult {
  deletedLectureId: string;
}

export interface CreateLectureInput {
  title: string;
  freePreview?: boolean;
  video: File;
}

export interface UpdateLectureInput {
  title?: string;
  freePreview?: boolean;
}

export interface ReorderLecturesInput {
  lectureIds: string[];
}

export interface LecturePlaybackDTO {
  lectureId: string;
  playbackUrl: string;
  expiresAt: string;
  durationSeconds: number;
}
