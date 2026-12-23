import type { LectureDraft } from "@/types";

import { useState } from "react";
import { PlusIcon, VideoIcon, LockOpenIcon, RotateCcwIcon } from "lucide-react";
import { toast } from "sonner";

import FloatingInput from "@/components/ui/floating-input";
import MediaUpload from "@/components/ui/media-upload";

import LectureRow from "./lecture-row";

const INITIAL_DRAFT = {
  title: "",
  videoUrl: "",
  duration: "10 mins",
  freePreview: false,
};

interface CurriculamEditorProps {
  lectures: LectureDraft[];
  uploadingVideo: boolean;
  onChange: (lectures: LectureDraft[]) => void;
  onUploadVideo: (file: File) => Promise<string | null>;
}

export default function CurriculamEditor({
  lectures,
  uploadingVideo,
  onChange,
  onUploadVideo,
}: CurriculamEditorProps) {
  const [draft, setDraft] = useState(INITIAL_DRAFT);

  const handleDraftChange = <K extends keyof typeof INITIAL_DRAFT>(
    key: K,
    value: (typeof INITIAL_DRAFT)[K],
  ) => {
    setDraft((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleVideoUpload = async (file: File) => {
    const url = await onUploadVideo(file);
    if (!url) return;

    handleDraftChange("videoUrl", url);
  };

  const handleResetDraft = () => {
    if (uploadingVideo) return;
    setDraft({ ...INITIAL_DRAFT });
  };

  const handleAddLecture = (): void => {
    if (uploadingVideo) {
      toast.warning("Upload in progress", {
        description: "Please wait for the video upload to finish.",
      });

      return;
    }

    if (!draft.title.trim()) {
      toast.error("Lecture title is required", {
        description: "Enter a descriptive title for your lesson.",
      });

      return;
    }

    if (!draft.duration.trim()) {
      toast.error("Lecture duration is required");

      return;
    }

    if (!draft.videoUrl) {
      toast.error("Lecture video is required", {
        description: "Upload a video before adding this lesson.",
      });

      return;
    }

    const newLecture: LectureDraft = {
      title: draft.title.trim(),
      duration: draft.duration.trim(),
      videoUrl: draft.videoUrl,
      freePreview: draft.freePreview,
    };

    onChange([...lectures, newLecture]);
    setDraft({ ...INITIAL_DRAFT });

    toast.success("Lesson added", {
      description: `"${newLecture.title}" has been added to your curriculum.`,
    });
  };

  const canAddLecture = Boolean(
    draft.title.trim() &&
    draft.duration.trim() &&
    draft.videoUrl &&
    !uploadingVideo,
  );

  const isDraftDirty =
    draft.title !== INITIAL_DRAFT.title ||
    draft.duration !== INITIAL_DRAFT.duration ||
    draft.videoUrl !== INITIAL_DRAFT.videoUrl ||
    draft.freePreview !== INITIAL_DRAFT.freePreview;

  const updateLecture = (index: number, updates: Partial<LectureDraft>) => {
    onChange(
      lectures.map((lecture, idx) =>
        idx === index ? { ...lecture, ...updates } : lecture,
      ),
    );
  };

  const removeLecture = (index: number) => {
    onChange(lectures.filter((_, idx) => idx !== index));
  };

  const handleMoveLecture = (index: number, direction: "up" | "down"): void => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= lectures.length) {
      return;
    }

    const next = [...lectures];
    const currentLecture = next[index];
    const targetLecture = next[target];

    if (!currentLecture || !targetLecture) {
      return;
    }

    next[index] = targetLecture;
    next[target] = currentLecture;

    onChange(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
        <div>
          <h2 className="text-sm font-medium">
            Curriculam & Lessons ({lectures.length})
          </h2>

          <p className="mt-0.5 text-xs text-secondary/65">
            Organize lessons and reorder lectures with up/down arrows
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {lectures.length === 0 ? (
          <div className="editor-lecture-empty">
            <div className="editor-lecture-empty-icon">
              <VideoIcon className="size-6" strokeWidth={1.5} />
            </div>

            <h3 className="text-sm font-semibold text-secondary">
              No lessons added yet
            </h3>

            <p className="mt-1 max-w-64 text-xs leading-relaxed text-secondary/50">
              Start building your curriculum by adding your first video lesson.
            </p>
          </div>
        ) : (
          lectures.map((lecture, index) => (
            <LectureRow
              key={lecture._id}
              lecture={lecture}
              index={index}
              totalLectures={lectures.length}
              onChange={(updates) => updateLecture(index, updates)}
              onMove={(direction) => handleMoveLecture(index, direction)}
              onRemove={() => removeLecture(index)}
            />
          ))
        )}
      </div>

      <section className="editor-add-lesson">
        {/* Header */}
        <div className="editor-add-lesson-header">
          <div className="editor-add-lesson-icon">
            <PlusIcon className="size-5" strokeWidth={1.75} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-secondary">
              Add New Lesson
            </h3>

            <p className="mt-0.5 text-xs text-secondary/50">
              Create a new video lesson for your curriculum.
            </p>
          </div>

          <span className="editor-add-lesson-badge">
            Lesson {String(lectures.length + 1).padStart(2, "0")}
          </span>
        </div>

        {/* Lesson information */}
        <div className="editor-add-lesson-body">
          <div className="editor-add-lesson-fields">
            <FloatingInput
              label="Lecture title"
              type="text"
              value={draft.title}
              onChange={(event) =>
                handleDraftChange("title", event.target.value)
              }
              hint="Give your lesson a descriptive title."
              maxLength={150}
            />

            <FloatingInput
              label="Duration"
              type="text"
              value={draft.duration}
              onChange={(event) =>
                handleDraftChange("duration", event.target.value)
              }
              hint="e.g. 10 mins"
              maxLength={30}
            />
          </div>

          {/* Video upload */}
          <MediaUpload
            type="video"
            label="Lecture video"
            value={draft.videoUrl}
            uploading={uploadingVideo}
            onChange={handleVideoUpload}
            onRemove={() => handleDraftChange("videoUrl", "")}
            hint="Upload the video recording for this lesson."
            maxSize={100}
            required
          />

          {/* Free preview setting */}
          <label className="editor-add-lesson-preview">
            <div
              className={`editor-add-lesson-preview-icon ${
                draft.freePreview ? "is-active" : ""
              }`}
            >
              <LockOpenIcon className="size-4" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-secondary">
                Enable free preview
              </p>

              <p className="mt-1 text-[11px] leading-relaxed text-secondary/50">
                Allow students to watch this lesson without enrolling.
              </p>
            </div>

            <input
              type="checkbox"
              role="switch"
              aria-checked={draft.freePreview}
              checked={draft.freePreview}
              onChange={(event) =>
                handleDraftChange("freePreview", event.target.checked)
              }
              className="editor-lecture-switch-input"
            />

            <span className="editor-lecture-switch" aria-hidden="true">
              <span className="editor-lecture-switch-thumb" />
            </span>
          </label>
        </div>

        {/* Actions */}
        <div className="editor-add-lesson-footer">
          <p className="text-[11px] text-secondary/45">
            Lessons can be reordered after adding.
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleResetDraft}
              disabled={!isDraftDirty || uploadingVideo}
              className="btn-reset-lesson"
            >
              <RotateCcwIcon className="size-3.5" />
              Reset fields
            </button>

            <button
              type="button"
              onClick={handleAddLecture}
              disabled={!canAddLecture}
              className="btn-add-lesson"
            >
              <PlusIcon className="size-4" />
              Add Lesson
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
