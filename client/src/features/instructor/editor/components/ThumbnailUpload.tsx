import {
  ImageIcon,
  LightbulbIcon,
  CheckCircle2Icon,
  EyeIcon,
} from "lucide-react";

import MediaUpload from "@/components/ui/media-upload";

interface ThumbnailUploadProps {
  thumbnail: string;
  uploading: boolean;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => void;
}

const THUMBNAIL_GUIDELINES = [
  "Use a 16:9 aspect ratio.",
  "Choose a clear, high-quality image.",
  "Keep text minimal and readable.",
  "Make it relevant to your course.",
];

export default function ThumbnailUpload({
  thumbnail,
  uploading,
  onUpload,
  onRemove,
}: ThumbnailUploadProps) {
  return (
    <section className="editor-thumbnail-card">
      {/* Header */}
      <div className="editor-thumbnail-header">
        <div className="editor-thumbnail-icon">
          <ImageIcon className="size-5" strokeWidth={1.75} />
        </div>

        <div className="flex-1 min-w-0">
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
          type="image"
          label="Thumbnail image"
          value={thumbnail}
          uploading={uploading}
          onChange={onUpload}
          onRemove={onRemove}
          maxSize={5}
          hint="Recommended size: 1280 × 720 pixels."
          required
        />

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
    </section>
  );
}
