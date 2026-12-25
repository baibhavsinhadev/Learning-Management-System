import { useRef, useState } from "react";
import { toast } from "sonner";

import type { CourseStatus, CourseSummaryDTO } from "@/types";

import { instructorCourseService } from "../../services/instructor-course.service";
import { THUMBNAIL_MESSAGES } from "../constants/thumbnail.constants";
import { validateThumbnail } from "../validation/thumbnail.validation";

type ThumbnailOperation = "idle" | "uploading" | "removing" | "reconciling";

interface UseThumbnailManagerOptions {
  courseId: string;
  thumbnail: string | null;
  status: CourseStatus;
  disabled?: boolean;
  onUpdated: (course: CourseSummaryDTO) => void;
}

export default function useThumbnailManager({
  courseId,
  thumbnail,
  status,
  disabled = false,
  onUpdated,
}: UseThumbnailManagerOptions) {
  const mutationLockRef = useRef(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [operation, setOperation] = useState<ThumbnailOperation>("idle");
  const [error, setError] = useState("");
  const [requiresRefresh, setRequiresRefresh] = useState(false);

  const isBusy = operation !== "idle";

  const canRemove = Boolean(thumbnail) && status === "draft";

  const selectFile = (file: File) => {
    if (disabled || mutationLockRef.current || requiresRefresh) {
      return;
    }

    const validationError = validateThumbnail(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setSelectedFile(file);
  };

  const discardSelection = () => {
    if (mutationLockRef.current) return;

    setSelectedFile(null);
    setError("");
  };

  const reconcileThumbnail = async () => {
    setOperation("reconciling");

    try {
      const latest = await instructorCourseService.getCourseById(courseId);

      onUpdated(latest);
      setRequiresRefresh(false);
    } catch {
      setRequiresRefresh(true);

      setError(
        "Unable to verify the saved thumbnail. Refresh its status before making another change.",
      );
    }
  };

  const refreshThumbnail = async () => {
    if (mutationLockRef.current || disabled) {
      return;
    }

    mutationLockRef.current = true;
    setError("");

    try {
      await reconcileThumbnail();
    } finally {
      mutationLockRef.current = false;
      setOperation("idle");
    }
  };

  const uploadThumbnail = async () => {
    if (
      !selectedFile ||
      disabled ||
      requiresRefresh ||
      mutationLockRef.current
    ) {
      return;
    }

    const file = selectedFile;
    const validationError = validateThumbnail(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    mutationLockRef.current = true;

    setOperation("uploading");
    setError("");

    try {
      const updated = await instructorCourseService.uploadThumbnail(
        courseId,
        file,
      );

      onUpdated(updated);
      setSelectedFile(null);

      toast.success(
        thumbnail
          ? THUMBNAIL_MESSAGES.REPLACE_SUCCESS
          : THUMBNAIL_MESSAGES.UPLOAD_SUCCESS,
      );
    } catch (cause: unknown) {
      const message =
        cause instanceof Error
          ? cause.message
          : THUMBNAIL_MESSAGES.UPLOAD_FAILED;

      setError(message);

      toast.error(THUMBNAIL_MESSAGES.UPLOAD_FAILED, {
        description: message,
      });

      await reconcileThumbnail();
    } finally {
      mutationLockRef.current = false;
      setOperation("idle");
    }
  };

  const removeThumbnail = async () => {
    if (disabled || !canRemove || requiresRefresh || mutationLockRef.current) {
      return;
    }

    mutationLockRef.current = true;

    setOperation("removing");
    setError("");

    try {
      const updated = await instructorCourseService.deleteThumbnail(courseId);

      onUpdated(updated);
      setSelectedFile(null);

      toast.success(THUMBNAIL_MESSAGES.REMOVE_SUCCESS);
    } catch (cause: unknown) {
      const message =
        cause instanceof Error
          ? cause.message
          : THUMBNAIL_MESSAGES.REMOVE_FAILED;

      setError(message);

      toast.error(THUMBNAIL_MESSAGES.REMOVE_FAILED, {
        description: message,
      });

      await reconcileThumbnail();
    } finally {
      mutationLockRef.current = false;
      setOperation("idle");
    }
  };

  return {
    selectedFile,
    operation,
    isBusy,
    canRemove,
    error,
    requiresRefresh,

    selectFile,
    discardSelection,
    uploadThumbnail,
    removeThumbnail,
    refreshThumbnail,
  };
}
