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
    <header className="bg-white border-b border-zinc-200 pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/instructor"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary/65 hover:text-secondary transition"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Back to Studio</span>
          </Link>

          <span className="text-secondary/20">/</span>

          <h1 className="text-xs font-medium truncate">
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
