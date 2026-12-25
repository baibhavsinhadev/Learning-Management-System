import { ArrowLeftIcon, LoaderCircleIcon, SaveIcon } from "lucide-react";

import type { CourseStatus } from "@/types";

interface EditorHeaderProps {
  isEdit: boolean;
  submitting: boolean;
  isDirty: boolean;
  status?: CourseStatus;
  onExit: () => void;
}

export default function EditorHeader({
  isEdit,
  submitting,
  isDirty,
  status = "draft",
  onExit,
}: EditorHeaderProps) {
  return (
    <header className="border-b border-zinc-200 bg-white pt-10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            disabled={submitting}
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
              status === "published" ? "is-published" : "is-draft"
            }`}
          >
            <span className="instructor-course-status-dot" aria-hidden="true" />

            {status === "published" ? "Published" : "Draft"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <output className="mr-2 text-[11px] text-secondary/50">
            {submitting
              ? "Saving..."
              : isDirty
                ? "Unsaved changes"
                : isEdit
                  ? "All changes saved"
                  : ""}
          </output>

          <button
            type="button"
            className="btn-cancel"
            disabled={submitting}
            onClick={onExit}
          >
            Cancel
          </button>

          <button
            type="submit"
            form="course-editor-form"
            disabled={submitting || (isEdit && !isDirty)}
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
        </div>
      </div>
    </header>
  );
}
