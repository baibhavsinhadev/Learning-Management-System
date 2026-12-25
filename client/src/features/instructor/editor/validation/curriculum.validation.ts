import { CURRICULUM_LIMITS as LIMITS } from "../constants/curriculum.constants";

export function validateLectureTitle(value: string): string | null {
  const title = value.trim();

  if (title.length < LIMITS.TITLE_MIN_LENGTH) {
    return "Lecture title must contain at least 3 characters.";
  }

  if (title.length > LIMITS.TITLE_MAX_LENGTH) {
    return "Lecture title cannot exceed 150 characters.";
  }

  return null;
}

export function validateLectureVideo(file: File): string | null {
  if (file.size === 0) {
    return "The selected video is empty.";
  }

  if (!LIMITS.VIDEO_MIME_TYPES.some((type) => type === file.type)) {
    return "Please select an MP4, WebM or MOV video.";
  }

  if (file.size > LIMITS.VIDEO_MAX_SIZE_BYTES) {
    return "Video size must not exceed 100 MiB.";
  }

  return null;
}
