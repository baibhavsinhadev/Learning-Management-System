import { useEffect, useState } from "react";

import { UploadCloudIcon, LoaderCircleIcon } from "lucide-react";

import MediaUpload from "@/components/ui/media-upload";

import useObjectUrl from "@/hooks/use-object-url";
import useUnsavedChanges from "@/hooks/use-unsaved-changes";

import { validateLectureVideo } from "../validation/curriculum.validation";

interface ReplaceLectureVideoProps {
  title: string;
  disabled?: boolean;
  uploading?: boolean;
  onClose: () => void;
  onReplace: (file: File) => Promise<boolean>;
  onDirtyChange?: (dirty: boolean) => void;
}

export default function ReplaceLectureVideo({
  title,
  disabled = false,
  uploading = false,
  onClose,
  onReplace,
  onDirtyChange,
}: ReplaceLectureVideoProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const previewUrl = useObjectUrl(file);

  useUnsavedChanges(Boolean(file) || uploading);

  const handleReplace = async () => {
    if (!file || disabled || uploading) return;

    const validationError = validateLectureVideo(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    const success = await onReplace(file);
    if (success) onClose();
  };

  const isDirty = Boolean(file);

  useEffect(() => {
    onDirtyChange?.(isDirty);

    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  return (
    <section className="space-y-4 rounded-xl border border-primary/15 bg-primary/3 p-4">
      <div>
        <h3 className="text-sm font-medium">Replace Lecture Video</h3>

        <p className="mt-1 text-xs text-secondary/60">{title}</p>
      </div>

      <MediaUpload
        type="video"
        label="Replacement video"
        value={previewUrl}
        uploading={uploading}
        disabled={disabled}
        error={error}
        maxSize={100}
        onChange={(nextFile) => {
          const message = validateLectureVideo(nextFile);

          setError(message ?? "");

          if (!message) {
            setFile(nextFile);
          }
        }}
        onRemove={() => {
          setFile(null);
          setError("");
        }}
      />

      <p className="text-xs text-secondary/60">
        The current video will remain active until the replacement is
        successfully saved.
      </p>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={uploading || disabled}
          onClick={onClose}
          className="btn-cancel"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={!file || disabled || uploading}
          className="btn-create-course disabled:opacity-50"
          onClick={() => void handleReplace()}
        >
          {uploading ? (
            <LoaderCircleIcon className="size-4 animate-spin" />
          ) : (
            <UploadCloudIcon className="size-4" />
          )}

          {uploading ? "Replacing..." : "Replace Video"}
        </button>
      </div>
    </section>
  );
}
