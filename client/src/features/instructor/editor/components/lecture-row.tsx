import { useEffect, useState } from "react";

import {
  ChevronUpIcon,
  ChevronDownIcon,
  Trash2Icon,
  VideoIcon,
  LockIcon,
  LockOpenIcon,
  PlayCircleIcon,
  UploadCloudIcon,
  SaveIcon,
  XIcon,
  PencilIcon,
} from "lucide-react";

import type { InstructorLectureDTO, UpdateLectureInput } from "@/types";

import FloatingInput from "@/components/ui/floating-input";

import { formatLectureDuration } from "@/utils/duration";

import useUnsavedChanges from "@/hooks/use-unsaved-changes";

import { validateLectureTitle } from "../validation/curriculum.validation";

interface LectureRowProps {
  lecture: InstructorLectureDTO;
  index: number;
  totalLectures: number;
  disabled?: boolean;
  canDelete: boolean;

  onUpdate: (input: UpdateLectureInput) => Promise<boolean>;

  onMove: (direction: "up" | "down") => void;
  onRemove: () => void;
  onPreview: () => void;
  onReplace: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

export default function LectureRow({
  lecture,
  index,
  totalLectures,
  disabled = false,
  canDelete,
  onUpdate,
  onMove,
  onRemove,
  onPreview,
  onReplace,
  onDirtyChange,
}: LectureRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(lecture.title);
  const [titleError, setTitleError] = useState("");

  useUnsavedChanges(isEditing && title !== lecture.title);

  const handleSave = async () => {
    if (disabled) return;

    const error = validateLectureTitle(title);
    setTitleError(error ?? "");

    if (error) return;

    if (title.trim() === lecture.title) {
      setIsEditing(false);
      return;
    }

    const success = await onUpdate({ title: title.trim() });
    if (success) setIsEditing(false);
  };

  const isDirty = isEditing && title !== lecture.title;

  useEffect(() => {
    onDirtyChange?.(isDirty);

    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  return (
    <article className="editor-lecture-row">
      <div className="editor-lecture-main">
        <div className="editor-lecture-reorder">
          <button
            type="button"
            className="editor-lecture-move"
            disabled={disabled || index === 0}
            onClick={() => onMove("up")}
            aria-label={`Move lesson ${index + 1} up`}
          >
            <ChevronUpIcon className="size-3.5" />
          </button>

          <button
            type="button"
            className="editor-lecture-move"
            disabled={disabled || index === totalLectures - 1}
            onClick={() => onMove("down")}
            aria-label={`Move lesson ${index + 1} down`}
          >
            <ChevronDownIcon className="size-3.5" />
          </button>
        </div>

        <div className="editor-lecture-number">
          {String(index + 1).padStart(2, "0")}
        </div>

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <FloatingInput
              label="Lecture title"
              type="text"
              value={title}
              disabled={disabled}
              error={titleError}
              maxLength={150}
              onChange={(event) => {
                setTitle(event.target.value);
                setTitleError("");
              }}
            />
          ) : (
            <>
              <h3 className="text-sm font-medium wrap-break-word">
                {lecture.title}
              </h3>

              <p className="mt-1 text-xs text-secondary/50">
                {formatLectureDuration(lecture.durationSeconds)}
              </p>
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          {isEditing ? (
            <>
              <button
                type="button"
                disabled={disabled}
                className="btn-nav-icon"
                aria-label="Save lecture title"
                onClick={() => void handleSave()}
              >
                <SaveIcon className="size-4 text-primary" />
              </button>

              <button
                type="button"
                disabled={disabled}
                className="btn-nav-icon"
                aria-label="Cancel title editing"
                onClick={() => {
                  setTitle(lecture.title);
                  setTitleError("");
                  setIsEditing(false);
                }}
              >
                <XIcon className="size-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={disabled}
              className="btn-nav-icon"
              aria-label={`Edit ${lecture.title}`}
              onClick={() => {
                setTitle(lecture.title);
                setIsEditing(true);
              }}
            >
              <PencilIcon className="size-4" />
            </button>
          )}

          <button
            type="button"
            className="editor-lecture-delete disabled:opacity-40"
            disabled={disabled || !canDelete || isEditing}
            title={
              canDelete
                ? "Delete lecture"
                : "Published course lectures cannot be deleted"
            }
            aria-label={`Delete ${lecture.title}`}
            onClick={onRemove}
          >
            <Trash2Icon className="size-4" />
          </button>
        </div>
      </div>

      <div className="editor-lecture-footer flex-wrap gap-3">
        <div className="editor-lecture-meta">
          <VideoIcon className="size-3.5 shrink-0" />

          <span>Video lesson</span>

          <span className="editor-lecture-meta-dot" />

          <span
            className={`editor-lecture-access ${
              lecture.freePreview ? "is-free" : ""
            }`}
          >
            {lecture.freePreview ? (
              <LockOpenIcon className="size-3" />
            ) : (
              <LockIcon className="size-3" />
            )}

            {lecture.freePreview ? "Free preview" : "Restricted"}
          </span>
        </div>

        <label className="editor-lecture-preview">
          <span>Free preview</span>

          <input
            type="checkbox"
            role="switch"
            aria-checked={lecture.freePreview}
            checked={lecture.freePreview}
            disabled={disabled || isEditing}
            className="editor-lecture-switch-input"
            onChange={(event) =>
              void onUpdate({ freePreview: event.target.checked })
            }
          />

          <span className="editor-lecture-switch" aria-hidden="true">
            <span className="editor-lecture-switch-thumb" />
          </span>
        </label>
      </div>

      <div className="editor-lecture-actions">
        <button
          type="button"
          disabled={disabled || !lecture.hasVideo}
          onClick={onPreview}
          className="editor-lecture-action"
        >
          <PlayCircleIcon className="size-4" />
          Preview Video
        </button>

        <button
          type="button"
          disabled={disabled || isEditing}
          onClick={onReplace}
          className="editor-lecture-action"
        >
          <UploadCloudIcon className="size-4" />
          Replace Video
        </button>
      </div>
    </article>
  );
}
