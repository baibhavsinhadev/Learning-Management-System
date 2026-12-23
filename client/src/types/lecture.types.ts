export interface Lecture {
  _id: string;
  title: string;
  videoUrl: string;
  duration: string;
  freePreview: boolean;
}

export type LectureDraft = Omit<Lecture, "_id"> & {
  _id?: string;
};

export interface LecturePreview {
  title: string;
  url: string;
}
