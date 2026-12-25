import { apiRequest } from "@/lib/api-client";
import { LECTURE_ENDPOINTS } from "@/lib/api-endpoints";

import type {
  CreateLectureInput,
  UpdateLectureInput,
  ReorderLecturesInput,
  LectureMutationResult,
  DeleteLectureResult,
  LecturePlaybackDTO,
} from "@/types";

export const lectureService = {
  createLecture(
    courseId: string,
    input: CreateLectureInput,
    signal?: AbortSignal,
  ): Promise<LectureMutationResult> {
    const formData = new FormData();
    formData.append("title", input.title);
    formData.append("freePreview", String(input.freePreview ?? false));
    formData.append("video", input.video);

    return apiRequest<LectureMutationResult>(
      LECTURE_ENDPOINTS.ROOT(courseId),
      { method: "POST", body: formData, signal },
      "required",
    );
  },

  updateLecture(
    courseId: string,
    lectureId: string,
    input: UpdateLectureInput,
  ): Promise<LectureMutationResult> {
    return apiRequest<LectureMutationResult>(
      LECTURE_ENDPOINTS.DETAIL(courseId, lectureId),
      { method: "PATCH", body: JSON.stringify(input) },
      "required",
    );
  },

  replaceVideo(
    courseId: string,
    lectureId: string,
    video: File,
    signal?: AbortSignal,
  ): Promise<LectureMutationResult> {
    const formData = new FormData();
    formData.append("video", video);

    return apiRequest<LectureMutationResult>(
      LECTURE_ENDPOINTS.VIDEO(courseId, lectureId),
      { method: "PUT", body: formData, signal },
      "required",
    );
  },

  deleteLecture(
    courseId: string,
    lectureId: string,
  ): Promise<DeleteLectureResult> {
    return apiRequest<DeleteLectureResult>(
      LECTURE_ENDPOINTS.DETAIL(courseId, lectureId),
      { method: "DELETE" },
      "required",
    );
  },

  reorderLectures(
    courseId: string,
    input: ReorderLecturesInput,
  ): Promise<LectureMutationResult> {
    return apiRequest<LectureMutationResult>(
      LECTURE_ENDPOINTS.REORDER(courseId),
      { method: "PATCH", body: JSON.stringify(input) },
      "required",
    );
  },

  getPlayback(
    courseId: string,
    lectureId: string,
    signal?: AbortSignal,
  ): Promise<LecturePlaybackDTO> {
    return apiRequest<LecturePlaybackDTO>(
      LECTURE_ENDPOINTS.PLAYBACK(courseId, lectureId),
      { signal },
      "optional",
    );
  },
};
