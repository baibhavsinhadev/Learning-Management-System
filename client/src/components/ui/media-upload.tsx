import { useId, useRef, useState } from "react";

import {
  ImagePlusIcon,
  VideoIcon,
  Trash2Icon,
  UploadCloudIcon,
  CircleAlertIcon,
  InfoIcon,
  LoaderCircleIcon,
} from "lucide-react";

interface MediaUploadProps {
  type: "image" | "video";
  label: string;
  value?: string;
  hint?: string;
  error?: string;
  removeDisabledReason?: string;
  required?: boolean;
  disabled?: boolean;
  uploading?: boolean;
  removeDisabled?: boolean;
  progress?: number;
  maxSize?: number;
  onChange: (file: File) => void | Promise<void>;
  onRemove: () => void;
}

const MEDIA_CONFIG = {
  image: {
    accept: "image/jpeg,image/png,image/webp",
    formats: "PNG, JPG or WEBP",
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxSize: 5,
    icon: ImagePlusIcon,
  },
  video: {
    accept: "video/mp4,video/webm,video/quicktime",
    formats: "MP4, WEBM or MOV",
    mimeTypes: ["video/mp4", "video/webm", "video/quicktime"],
    maxSize: 100,
    icon: VideoIcon,
  },
};

export default function MediaUpload({
  type,
  label,
  value,
  hint,
  error,
  removeDisabledReason,
  required = false,
  disabled = false,
  uploading = false,
  removeDisabled = false,
  progress,
  maxSize,
  onChange,
  onRemove,
}: MediaUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState("");
  const [fileName, setFileName] = useState("");

  const config = MEDIA_CONFIG[type];
  const Icon = config.icon;

  const sizeLimit = maxSize ?? config.maxSize;
  const isDisabled = disabled || uploading;
  const displayError = error || localError;

  const uploadProgress = Math.min(100, Math.max(0, progress ?? 0));

  const handleFile = async (file?: File) => {
    if (!file || isDisabled) return;

    setLocalError("");

    if (file.size === 0) {
      setLocalError("The selected file is empty.");
      return;
    }

    if (!config.mimeTypes.includes(file.type)) {
      setLocalError(
        `Unsupported file format. Please upload ${config.formats}.`,
      );
      return;
    }

    if (file.size > sizeLimit * 1024 * 1024) {
      setLocalError(`File size must not exceed ${sizeLimit} MiB.`);
      return;
    }

    setFileName(file.name);

    try {
      await onChange(file);
    } catch {
      setLocalError("Unable to upload file. Please try again.");
    }
  };

  const handleRemove = () => {
    if (isDisabled || removeDisabled) return;

    setFileName("");
    setLocalError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    onRemove();
  };

  return (
    <div className="media-upload">
      {/* Label */}
      <label htmlFor={inputId} className="media-upload-label">
        {label}

        {required && <span className="floating-required">*</span>}
      </label>

      {/* Native file input */}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={config.accept}
        disabled={isDisabled}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];

          event.target.value = "";

          void handleFile(file);
        }}
      />

      {uploading ? (
        /* Uploading state */
        <div className="media-upload-loading" aria-busy="true">
          <div className="flex items-center gap-3">
            <div className="media-upload-icon">
              <LoaderCircleIcon className="size-5 animate-spin motion-reduce:animate-none" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">
                {fileName || `Uploading ${type}`}
              </p>

              <output className="mt-1 block text-[11px] text-secondary/50">
                Uploading {type}...
              </output>
            </div>

            {progress !== undefined && (
              <span className="text-xs font-semibold text-primary tabular-nums">
                {Math.round(uploadProgress)}%
              </span>
            )}
          </div>

          {progress !== undefined && (
            <div className="media-upload-progress">
              <progress
                className="sr-only"
                aria-label="Upload progress"
                max={100}
                value={uploadProgress}
              />

              <div
                aria-hidden="true"
                className="media-upload-progress-fill"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>
      ) : value ? (
        /* Uploaded preview */
        <div className="media-upload-preview">
          <div className="media-upload-preview-content">
            {type === "image" ? (
              <img
                src={value}
                alt={`${label} preview`}
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                src={value}
                controls
                preload="metadata"
                className="h-full w-full object-contain"
              />
            )}
          </div>

          <div className="media-upload-preview-footer">
            <div className="flex min-w-0 items-center gap-2">
              <Icon className="size-4 shrink-0 text-primary" />

              <span className="truncate text-xs font-medium">
                {fileName ||
                  (type === "image" ? "Uploaded image" : "Uploaded video")}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => inputRef.current?.click()}
                className="media-upload-action"
                aria-label={`Replace ${type}`}
                title={`Replace ${type}`}
              >
                <UploadCloudIcon className="size-4" />
              </button>

              <button
                type="button"
                disabled={isDisabled || removeDisabled}
                onClick={handleRemove}
                className="media-upload-action media-upload-remove disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={`Remove ${type}`}
                title={removeDisabledReason ?? `Remove ${type}`}
              >
                <Trash2Icon className="size-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty upload area */
        <button
          type="button"
          disabled={isDisabled}
          aria-label={`Upload ${label}`}
          aria-describedby={
            displayError
              ? `${inputId}-error`
              : hint
                ? `${inputId}-hint`
                : undefined
          }
          className={`media-upload-dropzone ${
            isDragging ? "is-dragging" : ""
          } ${displayError ? "media-upload-error" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();

            if (!isDisabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);

            void handleFile(event.dataTransfer.files[0]);
          }}
        >
          <div className="media-upload-icon">
            <Icon className="size-5" strokeWidth={1.75} />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-secondary/65">
              <span className="font-semibold text-primary">
                Click to upload
              </span>{" "}
              or drag and drop
            </p>

            <p className="text-[11px] text-secondary/45">{config.formats}</p>
          </div>

          <span className="media-upload-size">Maximum {sizeLimit} MB</span>
        </button>
      )}

      {/* Error or hint */}
      {displayError ? (
        <p id={`${inputId}-error`} className="floating-error" role="alert">
          <CircleAlertIcon className="size-3 shrink-0" />
          <span>{displayError}</span>
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="floating-hint">
          <InfoIcon className="mt-0.5 size-3 shrink-0" />
          <span>{hint}</span>
        </p>
      ) : null}
    </div>
  );
}
