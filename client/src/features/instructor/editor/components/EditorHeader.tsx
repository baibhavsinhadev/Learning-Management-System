import { ArrowLeftIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface EditorHeaderProps {
  isEdit: boolean;
  submitting: boolean;
  onSubmit: any;
}

export default function EditorHeader({
  isEdit,
  submitting,
  onSubmit,
}: EditorHeaderProps) {
  return (
    <header className="border-b border-zinc-200 bg-white pt-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/instructor"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary/65 transition hover:text-secondary"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>Back to Studio</span>
          </Link>

          <span className="text-secondary/20">/</span>

          <h1 className="truncate text-xs font-medium">
            {isEdit ? "Edit Course & Curriculam" : "Create New Course"}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/instructor" className="btn-cancel">
            Cancel
          </Link>

          <button
            onClick={onSubmit}
            disabled={submitting}
            type="button"
            className="btn-save"
          >
            {submitting
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Publish Couse"}
          </button>
        </div>
      </div>
    </header>
  );
}
