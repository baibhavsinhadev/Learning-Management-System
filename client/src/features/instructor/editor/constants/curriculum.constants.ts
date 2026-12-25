export const CURRICULUM_LIMITS = {
  MAX_LECTURES: 200,

  TITLE_MIN_LENGTH: 3,
  TITLE_MAX_LENGTH: 150,

  VIDEO_MAX_SIZE_MB: 100,
  VIDEO_MAX_SIZE_BYTES: 100 * 1024 * 1024,

  VIDEO_MIME_TYPES: ["video/mp4", "video/webm", "video/quicktime"],
} as const;

export const INITIAL_LECTURE_FORM = {
  title: "",
  freePreview: false,
};
