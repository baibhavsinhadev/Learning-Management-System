import { useEffect, useId, useRef } from "react";

import { LoaderCircleIcon, XIcon } from "lucide-react";

import type { PublicLectureDTO } from "@/types";

import useAuth from "@/hooks/use-auth";

import LecturePreviewPlayer from "./lecture-preview-player";

interface CoursePreviewModalProps {
  courseId: string;
  lecture: PublicLectureDTO;
  onClose: () => void;
}

export default function CoursePreviewModal({
  courseId,
  lecture,
  onClose,
}: CoursePreviewModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const { user, isAuthLoading } = useAuth();

  const authScope = user ? `${user._id}:${user.role}` : "guest";

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="course-preview-dialog"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="course-preview-header">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-primary">FREE PREVIEW</p>

          <h2
            id={titleId}
            className="mt-0.5 truncate text-sm font-semibold text-secondary"
          >
            {lecture.title}
          </h2>
        </div>

        <button
          type="button"
          autoFocus
          aria-label="Close course preview"
          className="course-preview-close"
          onClick={onClose}
        >
          <XIcon className="size-4" />
        </button>
      </div>

      {isAuthLoading ? (
        <div className="lecture-preview-state">
          <LoaderCircleIcon className="size-7 animate-spin text-white/70" />

          <output className="text-sm text-white/70">
            Restoring session...
          </output>
        </div>
      ) : (
        <LecturePreviewPlayer
          key={`${courseId}:${lecture._id}:${authScope}`}
          courseId={courseId}
          lectureId={lecture._id}
          authScope={authScope}
        />
      )}

      <div className="border-t border-zinc-100 px-5 py-3">
        <p className="text-xs text-secondary/50">
          You are watching a free preview of this course.
        </p>
      </div>
    </dialog>
  );
}
