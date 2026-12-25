import { useRef, useState } from "react";

import { toast } from "sonner";

import type {
  CreateLectureInput,
  InstructorLectureDTO,
  LectureMutationResult,
  UpdateLectureInput,
} from "@/types";

import { lectureService } from "@/features/lectures/services/lecture.service";

import { instructorCourseService } from "../../services/instructor-course.service";

import { CURRICULUM_LIMITS } from "../constants/curriculum.constants";

import {
  validateLectureTitle,
  validateLectureVideo,
} from "../validation/curriculum.validation";

export type CurriculumOperation =
  | "creating"
  | "updating"
  | "replacing"
  | "deleting"
  | "reordering"
  | "reconciling";

interface CurriculumOperationState {
  type: CurriculumOperation;
  lectureId?: string;
}

interface UseCurriculumManagerOptions {
  courseId: string;
  lectures: InstructorLectureDTO[];
  disabled?: boolean;
  onUpdated: (result: LectureMutationResult) => void;
}

export default function useCurriculumManager({
  courseId,
  lectures,
  disabled = false,
  onUpdated,
}: UseCurriculumManagerOptions) {
  const mutationLockRef = useRef(false);

  const [operation, setOperation] = useState<CurriculumOperationState | null>(
    null,
  );

  const [error, setError] = useState("");

  const [requiresRefresh, setRequiresRefresh] = useState(false);

  const isBusy = operation !== null;

  const reconcile = async (): Promise<boolean> => {
    setOperation({ type: "reconciling" });

    try {
      const course = await instructorCourseService.getCourseById(courseId);

      onUpdated({
        lectures: course.lectures,
        lectureCount: course.lectureCount,
        totalDurationSeconds: course.totalDurationSeconds,
      });

      setRequiresRefresh(false);

      return true;
    } catch {
      setRequiresRefresh(true);

      setError(
        "Unable to verify the saved curriculum. Refresh its status before making another change.",
      );

      return false;
    }
  };

  const refresh = async () => {
    if (disabled || mutationLockRef.current) {
      return false;
    }

    mutationLockRef.current = true;
    setError("");

    try {
      return await reconcile();
    } finally {
      mutationLockRef.current = false;
      setOperation(null);
    }
  };

  const mutate = async (
    nextOperation: CurriculumOperationState,
    request: () => Promise<LectureMutationResult>,
    successMessage: string,
  ): Promise<boolean> => {
    if (disabled || requiresRefresh || mutationLockRef.current) {
      return false;
    }

    mutationLockRef.current = true;

    setOperation(nextOperation);
    setError("");

    try {
      const result = await request();

      onUpdated(result);

      toast.success(successMessage);

      return true;
    } catch (cause: unknown) {
      const message =
        cause instanceof Error ? cause.message : "Unable to update curriculum.";

      setError(message);

      toast.error("Curriculum update failed", {
        description: message,
      });

      await reconcile();

      return false;
    } finally {
      mutationLockRef.current = false;
      setOperation(null);
    }
  };

  const reject = (message: string): false => {
    setError(message);
    toast.warning(message);

    return false;
  };

  const createLecture = async (input: CreateLectureInput) => {
    if (lectures.length >= CURRICULUM_LIMITS.MAX_LECTURES) {
      return reject("This course has reached the maximum of 200 lectures.");
    }

    const validationError =
      validateLectureTitle(input.title) ?? validateLectureVideo(input.video);

    if (validationError) {
      return reject(validationError);
    }

    return mutate(
      { type: "creating" },
      () =>
        lectureService.createLecture(courseId, {
          ...input,
          title: input.title.trim(),
        }),
      "Lecture added successfully.",
    );
  };

  const updateLecture = async (
    lectureId: string,
    input: UpdateLectureInput,
  ) => {
    if (input.title !== undefined) {
      const validationError = validateLectureTitle(input.title);

      if (validationError) {
        return reject(validationError);
      }
    }

    if (Object.keys(input).length === 0) {
      return true;
    }

    return mutate(
      {
        type: "updating",
        lectureId,
      },
      () =>
        lectureService.updateLecture(courseId, lectureId, {
          ...input,
          ...(input.title !== undefined && {
            title: input.title.trim(),
          }),
        }),
      "Lecture updated successfully.",
    );
  };

  const replaceVideo = async (lectureId: string, file: File) => {
    const validationError = validateLectureVideo(file);

    if (validationError) {
      return reject(validationError);
    }

    return mutate(
      {
        type: "replacing",
        lectureId,
      },
      () => lectureService.replaceVideo(courseId, lectureId, file),
      "Lecture video replaced successfully.",
    );
  };

  const deleteLecture = async (lectureId: string) => {
    return mutate(
      {
        type: "deleting",
        lectureId,
      },
      () => lectureService.deleteLecture(courseId, lectureId),
      "Lecture deleted successfully.",
    );
  };

  const moveLecture = async (lectureId: string, direction: "up" | "down") => {
    const index = lectures.findIndex((lecture) => lecture._id === lectureId);

    const nextIndex = index + (direction === "up" ? -1 : 1);

    if (index < 0 || nextIndex < 0 || nextIndex >= lectures.length) {
      return false;
    }

    const lectureIds = lectures.map((lecture) => lecture._id);
    const lectureIdAtIndex = lectureIds[index];
    const lectureIdAtNextIndex = lectureIds[nextIndex];

    if (lectureIdAtIndex === undefined || lectureIdAtNextIndex === undefined) {
      return false;
    }

    lectureIds[index] = lectureIdAtNextIndex;
    lectureIds[nextIndex] = lectureIdAtIndex;

    return mutate(
      { type: "reordering", lectureId },
      () => lectureService.reorderLectures(courseId, { lectureIds }),
      "Lecture order updated.",
    );
  };

  return {
    operation,
    isBusy,
    error,
    requiresRefresh,

    createLecture,
    updateLecture,
    replaceVideo,
    deleteLecture,
    moveLecture,
    refresh,
  };
}
