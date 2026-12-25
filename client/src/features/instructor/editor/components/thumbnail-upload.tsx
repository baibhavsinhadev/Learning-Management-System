import { useState } from "react";

import {
  ImageIcon,
  LightbulbIcon,
  CheckCircle2Icon,
  EyeIcon,
  UploadCloudIcon,
  LoaderCircleIcon,
  XIcon,
} from "lucide-react";

import type { CourseStatus, CourseSummaryDTO } from "@/types";

import type { EditorActivity } from "../types/editor-activity.types";

import MediaUpload from "@/components/ui/media-upload";
import ConfirmDialog from "@/components/ui/confirm-dialog";

import useObjectUrl from "@/hooks/use-object-url";
import useUnsavedChanges from "@/hooks/use-unsaved-changes";

import useThumbnailManager from "../hooks/use-thumbnail-manager";
import useEditorActivity from "../hooks/use-editor-activity";

import {
  THUMBNAIL_CONFIG,
  THUMBNAIL_MESSAGES,
} from "../constants/thumbnail.constants";

interface ThumbnailUploadProps {
  courseId: string;
  thumbnail: string | null;
  status: CourseStatus;
  disabled?: boolean;
  onUpdated: (course: CourseSummaryDTO) => void;
  onActivityChange?: (activity: EditorActivity) => void;
}

const THUMBNAIL_GUIDELINES = [
  "Use a 16:9 aspect ratio.",
  "Choose a clear, high-quality image.",
  "Keep text minimal and readable.",
  "Make it relevant to your course.",
];

export default function ThumbnailUpload({
  courseId,
  thumbnail,
  status,
  disabled = false,
  onUpdated,
  onActivityChange,
}: ThumbnailUploadProps) {
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);

  const manager = useThumbnailManager({
    courseId,
    thumbnail,
    status,
    disabled,
    onUpdated,
  });

  const previewUrl = useObjectUrl(manager.selectedFile);
  const hasSelection = Boolean(manager.selectedFile);
  const isDisabled = disabled || manager.isBusy || manager.requiresRefresh;

  useUnsavedChanges(hasSelection || manager.isBusy);
  useEditorActivity(
    {
      dirty: hasSelection,
      busy: manager.isBusy,
      uncertain: manager.requiresRefresh,
    },
    onActivityChange,
  );

  const handleConfirmRemove = async () => {
    await manager.removeThumbnail();

    setShowRemoveDialog(false);
  };

  return (
    <section className="editor-thumbnail-card">
      {/* Header */}
      <div className="editor-thumbnail-header">
        <div className="editor-thumbnail-icon">
          <ImageIcon className="size-5" strokeWidth={1.75} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-secondary">
            Course Thumbnail
          </h2>

          <p className="mt-0.5 text-xs text-secondary/50">
            Make a great first impression.
          </p>
        </div>
      </div>

      {/* Upload section */}
      <div className="editor-thumbnail-body">
        <MediaUpload
          key={thumbnail ?? "empty-thumbnail"}
          type="image"
          label="Thumbnail image"
          value={hasSelection ? previewUrl : (thumbnail ?? undefined)}
          uploading={manager.operation === "uploading"}
          disabled={isDisabled}
          error={manager.error}
          onChange={manager.selectFile}
          onRemove={() => {
            if (hasSelection) {
              manager.discardSelection();
            } else {
              setShowRemoveDialog(true);
            }
          }}
          removeDisabled={!hasSelection && !manager.canRemove}
          removeDisabledReason={
            !hasSelection && status === "published"
              ? THUMBNAIL_MESSAGES.PUBLISHED_REMOVE_FORBIDDEN
              : undefined
          }
          maxSize={THUMBNAIL_CONFIG.MAX_SIZE_MB}
          hint="Recommended size: 1280 × 720 pixels."
        />

        {/* Pending image actions */}
        {hasSelection && (
          <div className="thumbnail-pending-actions">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">
                {manager.selectedFile?.name}
              </p>

              <p className="mt-1 text-[11px] text-secondary/50">
                {manager.operation === "uploading"
                  ? "Uploading image..."
                  : "Selected image is not saved yet."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isDisabled}
                onClick={manager.discardSelection}
                className="thumbnail-discard-btn"
              >
                <XIcon className="size-3.5" />
                Discard
              </button>

              <button
                type="button"
                disabled={isDisabled}
                onClick={() => void manager.uploadThumbnail()}
                className="thumbnail-upload-btn"
              >
                {manager.operation === "uploading" ? (
                  <LoaderCircleIcon className="size-3.5 animate-spin" />
                ) : (
                  <UploadCloudIcon className="size-3.5" />
                )}

                {manager.operation === "uploading"
                  ? "Uploading..."
                  : thumbnail
                    ? "Replace Image"
                    : "Upload Image"}
              </button>
            </div>
          </div>
        )}

        {/* Mutation status */}
        {manager.operation === "removing" && (
          <output className="flex items-center gap-2 text-xs text-secondary/60">
            <LoaderCircleIcon className="size-3.5 animate-spin" />
            Removing thumbnail...
          </output>
        )}

        {manager.operation === "reconciling" && (
          <output className="flex items-center gap-2 text-xs text-secondary/60">
            <LoaderCircleIcon className="size-3.5 animate-spin" />
            Checking saved thumbnail...
          </output>
        )}

        {manager.requiresRefresh && (
          <button
            type="button"
            disabled={manager.isBusy || disabled}
            onClick={() => void manager.refreshThumbnail()}
            className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
          >
            Refresh thumbnail status
          </button>
        )}

        {status === "published" && (
          <p className="text-[11px] text-secondary/50">
            Published courses require a thumbnail. You can replace it but cannot
            remove it.
          </p>
        )}

        {/* Guidelines */}
        <div className="editor-thumbnail-guidelines">
          <div className="flex items-center gap-2">
            <LightbulbIcon className="size-4 text-primary" strokeWidth={1.75} />

            <h3 className="text-xs font-semibold text-secondary">
              Thumbnail guidelines
            </h3>
          </div>

          <ul className="space-y-2.5">
            {THUMBNAIL_GUIDELINES.map((guideline) => (
              <li key={guideline} className="editor-thumbnail-guideline">
                <CheckCircle2Icon
                  className="size-3.5 shrink-0 text-primary/80"
                  strokeWidth={1.75}
                />

                <span>{guideline}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="editor-thumbnail-footer">
        <EyeIcon className="size-4 shrink-0" strokeWidth={1.75} />
        <p>This image appears in the course catalog and course details page.</p>
      </div>

      <ConfirmDialog
        isOpen={showRemoveDialog}
        title="Remove thumbnail?"
        description="The current thumbnail will be removed from this course."
        itemLabel="Course thumbnail"
        itemName="Uploaded image"
        confirmLabel="Remove Image"
        holdDuration={1500}
        isLoading={manager.isBusy}
        onClose={() => {
          if (!manager.isBusy) setShowRemoveDialog(false);
        }}
        onConfirm={handleConfirmRemove}
      />
    </section>
  );
}
