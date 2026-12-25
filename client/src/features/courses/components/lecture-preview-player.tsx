import { useRef, useState } from "react";
import { AlertCircleIcon, LoaderCircleIcon, RefreshCwIcon } from "lucide-react";

import useLecturePlayback from "@/hooks/use-lecture-playback";

interface LecturePreviewPlayerProps {
  courseId: string;
  lectureId: string;
  authScope: string;
}

export default function LecturePreviewPlayer({
  courseId,
  lectureId,
  authScope,
}: LecturePreviewPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const resumeTimeRef = useRef(0);

  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const { playback, loading, error, refreshPlayback } = useLecturePlayback(
    courseId,
    lectureId,
    authScope,
  );

  const playbackUrl = playback?.playbackUrl;

  const hasMediaError = Boolean(playbackUrl) && failedUrl === playbackUrl;

  const handleRefresh = () => {
    const currentTime = videoRef.current?.currentTime;

    if (currentTime !== undefined && Number.isFinite(currentTime)) {
      resumeTimeRef.current = currentTime;
    }

    setFailedUrl(null);
    refreshPlayback();
  };

  if (loading) {
    return (
      <div className="lecture-preview-state">
        <LoaderCircleIcon className="size-7 animate-spin text-white/70" />

        <output className="text-sm text-white/70">
          Preparing your preview...
        </output>
      </div>
    );
  }

  if (error || !playbackUrl) {
    return (
      <div className="lecture-preview-state">
        <AlertCircleIcon className="size-8 text-white/60" />

        <p className="text-sm font-medium text-white">Unable to load preview</p>

        <p className="max-w-sm text-center text-xs text-white/60">
          {error ?? "Playback is currently unavailable."}
        </p>

        <button
          type="button"
          className="lecture-preview-retry"
          onClick={handleRefresh}
        >
          <RefreshCwIcon className="size-3.5" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="relative aspect-video bg-black">
      <video
        ref={videoRef}
        key={playbackUrl}
        src={playbackUrl}
        controls
        autoPlay
        playsInline
        preload="metadata"
        className="h-full w-full object-contain"
        onLoadedMetadata={(event) => {
          const video = event.currentTarget;

          if (resumeTimeRef.current > 0 && Number.isFinite(video.duration)) {
            video.currentTime = Math.min(
              resumeTimeRef.current,
              Math.max(0, video.duration - 0.1),
            );
          }
        }}
        onTimeUpdate={(event) => {
          resumeTimeRef.current = event.currentTarget.currentTime;
        }}
        onError={() => {
          setFailedUrl(playbackUrl);
        }}
      />

      {hasMediaError && (
        <div className="lecture-preview-error-overlay">
          <AlertCircleIcon className="size-8 text-white/60" />

          <p className="text-sm font-medium text-white">
            Video playback interrupted
          </p>

          <p className="max-w-sm text-center text-xs text-white/60">
            The playback session may have expired, or the video could not be
            loaded.
          </p>

          <button
            type="button"
            className="lecture-preview-retry"
            onClick={handleRefresh}
          >
            <RefreshCwIcon className="size-3.5" />
            Reload video
          </button>
        </div>
      )}
    </div>
  );
}
