import {
  ChevronUpIcon,
  ChevronDownIcon,
  Trash2Icon,
  VideoIcon,
  LockIcon,
  LockOpenIcon,
} from "lucide-react";

import FloatingInput from "@/components/ui/floating-input";
import type { LectureData } from "@/pages/instructor/instructor-panel";

interface LectureRowProps {
  lecture: LectureData;
  index: number;
  totalLectures: number;
  onChange: (updates: Partial<LectureData>) => void;
  onMove: (direction: "up" | "down") => void;
  onRemove: () => void;
}

export default function LectureRow({
  lecture,
  index,
  totalLectures,
  onChange,
  onMove,
  onRemove,
}: LectureRowProps) {
  const isFreePreview = Boolean(lecture.freePreview);

  return (
    <article className="editor-lecture-row">
      {/* Main content */}
      <div className="editor-lecture-main">
        {/* Reorder controls */}
        <div className="editor-lecture-reorder">
          <button
            type="button"
            className="editor-lecture-move"
            disabled={index === 0}
            onClick={() => onMove("up")}
            title="Move lesson up"
            aria-label={`Move lesson ${index + 1} up`}
          >
            <ChevronUpIcon className="size-3.5" />
          </button>

          <button
            type="button"
            className="editor-lecture-move"
            disabled={index === totalLectures - 1}
            onClick={() => onMove("down")}
            title="Move lesson down"
            aria-label={`Move lesson ${index + 1} down`}
          >
            <ChevronDownIcon className="size-3.5" />
          </button>
        </div>

        {/* Lecture number */}
        <div className="editor-lecture-number">
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Lecture fields */}
        <div className="editor-lecture-fields">
          <FloatingInput
            label="Lecture title"
            type="text"
            value={lecture.title}
            onChange={(event) => onChange({ title: event.target.value })}
            className="editor-lecture-input"
            required
          />

          <FloatingInput
            label="Duration"
            type="text"
            value={lecture.duration ?? ""}
            onChange={(event) => onChange({ duration: event.target.value })}
            className="editor-lecture-input"
          />
        </div>

        {/* Delete action */}
        <button
          type="button"
          className="editor-lecture-delete"
          title="Delete lecture"
          aria-label={`Delete lecture ${index + 1}`}
          onClick={onRemove}
        >
          <Trash2Icon className="size-4" />
        </button>
      </div>

      {/* Lecture footer */}
      <div className="editor-lecture-footer">
        <div className="editor-lecture-meta">
          <VideoIcon className="size-3.5 shrink-0" />

          <span>Video lesson</span>

          <span className="editor-lecture-meta-dot" />

          <span
            className={`editor-lecture-access ${
              isFreePreview ? "is-free" : ""
            }`}
          >
            {isFreePreview ? (
              <LockOpenIcon className="size-3 shrink-0" />
            ) : (
              <LockIcon className="size-3 shrink-0" />
            )}

            {isFreePreview ? "Free preview" : "Enrolled students only"}
          </span>
        </div>

        {/* Preview toggle */}
        <label className="editor-lecture-preview">
          <span>Free preview</span>

          <input
            type="checkbox"
            role="switch"
            aria-checked={isFreePreview}
            checked={isFreePreview}
            onChange={(event) =>
              onChange({
                freePreview: event.target.checked,
              })
            }
            className="editor-lecture-switch-input"
          />

          <span className="editor-lecture-switch" aria-hidden="true">
            <span className="editor-lecture-switch-thumb" />
          </span>
        </label>
      </div>
    </article>
  );
}
