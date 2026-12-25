import { useCallback, useEffect, useRef, useState } from "react";

import { XIcon, LoaderCircleIcon, AlertCircleIcon } from "lucide-react";

import type { InstructorLectureDTO } from "@/types";

import useApiQuery from "@/hooks/use-api-query";

import { lectureService } from "@/features/lectures/services/lecture.service";

interface InstructorLecturePreviewProps {
  courseId: string;
  lecture: InstructorLectureDTO;
  onClose: () => void;
}

export default function InstructorLecturePreview({
  courseId,
  lecture,
  onClose,
}: InstructorLecturePreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [playbackError, setPlaybackError] = useState(false);

  const fetchPlayback = useCallback(
    (signal: AbortSignal) =>
      lectureService.getPlayback(courseId, lecture._id, signal),
    [courseId, lecture._id],
  );

  const query = useApiQuery(
    JSON.stringify(["instructor-playback", courseId, lecture._id]),
    fetchPlayback,
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  const retryPlayback = () => {
    setPlaybackError(false);
    query.refetch();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="instructor-preview-title"
      className="m-auto w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-black/65"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="flex items-center justify-between gap-4 p-4">
        <div className="min-w-0">
          <h2
            id="instructor-preview-title"
            className="truncate text-sm font-semibold"
          >
            {lecture.title}
          </h2>

          <p className="mt-1 text-xs text-secondary/50">
            Instructor video preview
          </p>
        </div>

        <button
          type="button"
          className="btn-nav-icon"
          aria-label="Close video preview"
          onClick={onClose}
        >
          <XIcon className="size-5" />
        </button>
      </header>

      <div className="flex aspect-video items-center justify-center bg-black">
        {query.loading ? (
          <output className="flex items-center gap-2 text-sm text-white/70">
            <LoaderCircleIcon className="size-5 animate-spin" />
            Authorizing playback...
          </output>
        ) : query.error || playbackError || !query.data ? (
          <div className="space-y-3 p-6 text-center text-white">
            <AlertCircleIcon className="mx-auto size-7 text-white/50" />

            <p className="text-sm">Unable to play this video.</p>

            <button
              type="button"
              onClick={retryPlayback}
              className="rounded-lg bg-white/10 px-4 py-2 text-xs hover:bg-white/20"
            >
              Retry Playback
            </button>
          </div>
        ) : (
          <video
            key={query.data.playbackUrl}
            src={query.data.playbackUrl}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-contain"
            onError={() => setPlaybackError(true)}
          />
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 p-4">
        <p className="text-xs text-secondary/50">
          Playback access is temporary.
        </p>

        <button
          type="button"
          disabled={query.loading}
          onClick={retryPlayback}
          className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
        >
          Refresh Playback
        </button>
      </footer>
    </dialog>
  );
}
