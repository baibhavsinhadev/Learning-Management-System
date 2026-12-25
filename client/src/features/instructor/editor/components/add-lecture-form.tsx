import { useEffect, useState } from "react";

import { PlusIcon, RotateCcwIcon, LoaderCircleIcon } from "lucide-react";

import type { CreateLectureInput } from "@/types";

import FloatingInput from "@/components/ui/floating-input";
import MediaUpload from "@/components/ui/media-upload";

import useObjectUrl from "@/hooks/use-object-url";
import useUnsavedChanges from "@/hooks/use-unsaved-changes";

import {
  CURRICULUM_LIMITS,
  INITIAL_LECTURE_FORM,
} from "../constants/curriculum.constants";

import {
  validateLectureTitle,
  validateLectureVideo,
} from "../validation/curriculum.validation";

interface AddLectureFormProps {
  disabled?: boolean;
  uploading?: boolean;
  onCreate: (input: CreateLectureInput) => Promise<boolean>;
  onDirtyChange?: (dirty: boolean) => void;
}

export default function AddLectureForm({
  disabled = false,
  uploading = false,
  onCreate,
  onDirtyChange,
}: AddLectureFormProps) {
  const [draft, setDraft] = useState(INITIAL_LECTURE_FORM);
  const [video, setVideo] = useState<File | null>(null);
  const [titleError, setTitleError] = useState("");
  const [videoError, setVideoError] = useState("");

  const previewUrl = useObjectUrl(video);
  const isDirty = Boolean(draft.title) || draft.freePreview || Boolean(video);

  useUnsavedChanges(isDirty || uploading);

  const resetDraft = () => {
    setDraft({ ...INITIAL_LECTURE_FORM });
    setVideo(null);
    setTitleError("");
    setVideoError("");
  };

  const handleSelectVideo = (file: File) => {
    const error = validateLectureVideo(file);
    setVideoError(error ?? "");

    if (!error) {
      setVideo(file);
    }
  };

  const handleCreate = async () => {
    if (disabled || uploading) return;

    const nextTitleError = validateLectureTitle(draft.title);

    const nextVideoError = video
      ? validateLectureVideo(video)
      : "Please select a lecture video.";

    setTitleError(nextTitleError ?? "");
    setVideoError(nextVideoError ?? "");

    if (nextTitleError || nextVideoError || !video) {
      return;
    }

    const success = await onCreate({
      title: draft.title.trim(),
      freePreview: draft.freePreview,
      video,
    });

    if (success) {
      resetDraft();
    }
  };

  useEffect(() => {
    onDirtyChange?.(isDirty);

    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  return (
    <section className="space-y-4 rounded-xl border border-zinc-200 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Add New Lecture</h3>

        <button
          type="button"
          disabled={disabled || uploading}
          onClick={resetDraft}
          className="btn-nav-icon"
          aria-label="Reset lecture form"
        >
          <RotateCcwIcon className="size-4" />
        </button>
      </div>

      <FloatingInput
        label="Lecture title"
        type="text"
        value={draft.title}
        maxLength={CURRICULUM_LIMITS.TITLE_MAX_LENGTH}
        disabled={disabled || uploading}
        error={titleError}
        required
        onChange={(event) => {
          setDraft((previous) => ({
            ...previous,
            title: event.target.value,
          }));

          setTitleError("");
        }}
      />

      <MediaUpload
        type="video"
        label="Lecture video"
        value={previewUrl}
        uploading={uploading}
        disabled={disabled}
        error={videoError}
        maxSize={CURRICULUM_LIMITS.VIDEO_MAX_SIZE_MB}
        hint="Duration will be calculated automatically."
        onChange={handleSelectVideo}
        onRemove={() => {
          setVideo(null);
          setVideoError("");
        }}
        required
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="editor-lecture-preview">
          <span>Free preview</span>

          <input
            type="checkbox"
            role="switch"
            aria-checked={draft.freePreview}
            checked={draft.freePreview}
            disabled={disabled || uploading}
            className="editor-lecture-switch-input"
            onChange={(event) =>
              setDraft((previous) => ({
                ...previous,
                freePreview: event.target.checked,
              }))
            }
          />

          <span className="editor-lecture-switch" aria-hidden="true">
            <span className="editor-lecture-switch-thumb" />
          </span>
        </label>

        <button
          type="button"
          disabled={disabled || uploading}
          className="btn-create-course disabled:opacity-50"
          onClick={() => void handleCreate()}
        >
          {uploading ? (
            <LoaderCircleIcon className="size-4 animate-spin" />
          ) : (
            <PlusIcon className="size-4" />
          )}

          {uploading ? "Uploading lecture..." : "Add Lecture"}
        </button>
      </div>
    </section>
  );
}
