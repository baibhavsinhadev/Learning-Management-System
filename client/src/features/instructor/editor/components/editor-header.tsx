import {
  ArrowLeftIcon,
  LoaderCircleIcon,
  SaveIcon,
  GlobeIcon,
  ExternalLinkIcon,
} from "lucide-react";

import { Link } from "react-router-dom";

import type { CourseStatus } from "@/types";

interface EditorHeaderProps {
  courseId?: string;
  isEdit: boolean;
  submitting: boolean;
  publishing: boolean;
  isDirty: boolean;
  mediaDirty: boolean;
  mediaBusy: boolean;
  mediaUncertain: boolean;
  canPublish: boolean;
  status?: CourseStatus;
  onExit: () => void;
  onPublish: () => void;
}

export default function EditorHeader({
  courseId,
  isEdit,
  submitting,
  publishing,
  isDirty,
  mediaDirty,
  mediaBusy,
  mediaUncertain,
  canPublish,
  status = "draft",
  onExit,
  onPublish,
}: EditorHeaderProps) {
  const isBusy = submitting || publishing || mediaBusy;

  const isPublished = status === "published";

  const statusMessage = publishing
    ? "Publishing course..."
    : submitting
      ? "Saving changes..."
      : mediaBusy
        ? "Updating course media..."
        : mediaUncertain
          ? "Changes require verification"
          : isDirty || mediaDirty
            ? "Unsaved changes"
            : isEdit
              ? "All changes saved"
              : "";

  return (
    <header className="border-b border-zinc-200 bg-white pt-10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={onExit}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-secondary/65 transition hover:text-secondary disabled:opacity-50"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>Back to Studio</span>
          </button>

          <span className="text-secondary/20">/</span>

          <h1 className="truncate text-xs font-medium">
            {isEdit ? "Edit Course" : "Create New Course"}
          </h1>

          <span
            className={`instructor-course-status ${
              isPublished ? "is-published" : "is-draft"
            }`}
          >
            <span className="instructor-course-status-dot" aria-hidden="true" />

            {isPublished ? "Published" : "Draft"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <output className="mr-2 text-[11px] text-secondary/50">
            {statusMessage}
          </output>

          <button
            type="button"
            className="btn-cancel"
            disabled={isBusy}
            onClick={onExit}
          >
            Cancel
          </button>

          <button
            type="submit"
            form="course-editor-form"
            disabled={isBusy || (isEdit && !isDirty)}
            className="btn-create-course disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <LoaderCircleIcon className="size-3.5 animate-spin" />
            ) : (
              <SaveIcon className="size-3.5" />
            )}

            {submitting
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Save as Draft"}
          </button>

          {isEdit && !isPublished && (
            <button
              type="button"
              disabled={!canPublish}
              onClick={onPublish}
              className="btn-publish-course"
            >
              {publishing ? (
                <LoaderCircleIcon className="size-3.5 animate-spin" />
              ) : (
                <GlobeIcon className="size-3.5" />
              )}

              {publishing ? "Publishing..." : "Publish Course"}
            </button>
          )}

          {isPublished && courseId && (
            <Link to={`/courses/${courseId}`} className="publication-view-link">
              View Course
              <ExternalLinkIcon className="size-3.5" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
