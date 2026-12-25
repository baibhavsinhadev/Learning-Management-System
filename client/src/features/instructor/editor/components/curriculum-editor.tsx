import { useCallback, useState } from "react";

import { VideoIcon, LoaderCircleIcon, AlertCircleIcon } from "lucide-react";

import type {
  CourseStatus,
  InstructorLectureDTO,
  LectureMutationResult,

} from "@/types";

import type { EditorActivity } from "../types/editor-activity.types.ts";

import ConfirmDialog from "@/components/ui/confirm-dialog";

import { formatCourseDuration } from "@/utils/duration";

import useUnsavedChanges from "@/hooks/use-unsaved-changes";
import useCurriculumManager from "../hooks/use-curriculum-manager";

import { CURRICULUM_LIMITS } from "../constants/curriculum.constants";

import LectureRow from "./lecture-row";
import AddLectureForm from "./add-lecture-form";
import ReplaceLectureVideo from "./replace-lecture-video";
import InstructorLecturePreview from "./instructor-lecture-preview";
import useEditorActivity from "../hooks/use-editor-activity.ts";

interface CurriculumEditorProps {
  courseId: string;
  status: CourseStatus;
  lectures: InstructorLectureDTO[];
  totalDurationSeconds: number;
  disabled?: boolean;

  onUpdated: (result: LectureMutationResult) => void;
  onActivityChange?: (activity: EditorActivity) => void;
}

export default function CurriculumEditor({
  courseId,
  status,
  lectures,
  totalDurationSeconds,
  disabled = false,
  onUpdated,
  onActivityChange
}: CurriculumEditorProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [dirtyItems, setDirtyItems] = useState<Record<string, boolean>>({});

  const manager = useCurriculumManager({
    courseId,
    lectures,
    disabled,
    onUpdated,
  });

  const lectureToDelete = lectures.find((lecture) => lecture._id === deleteId);

  const lectureToReplace = lectures.find(
    (lecture) => lecture._id === replaceId,
  );

  const lectureToPreview = lectures.find(
    (lecture) => lecture._id === previewId,
  );

  const isDisabled = disabled || manager.isBusy || manager.requiresRefresh;
  const canDelete = status === "draft";
  const isAtCapacity = lectures.length >= CURRICULUM_LIMITS.MAX_LECTURES;

  useUnsavedChanges(manager.isBusy);
  useEditorActivity(
    {
      dirty: Object.values(dirtyItems).some(Boolean),
      busy: manager.isBusy,
      uncertain: manager.requiresRefresh,
    },
    onActivityChange,
  );

  const handleConfirmDelete = async () => {
    if (!lectureToDelete || !canDelete) {
      return;
    }

    await manager.deleteLecture(lectureToDelete._id);
    setDeleteId(null);
  };

  const reportDirty = useCallback((id: string, dirty: boolean) => {
    setDirtyItems((previous) => {
      if (Boolean(previous[id]) === dirty) return previous;

      const next = { ...previous };

      if (dirty) {
        next[id] = true;
      } else {
        delete next[id];
      }

      return next;
    });
  }, []);

  return (
    <section className="space-y-5">
      {/* Curriculum header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-medium">Course Curriculum</h2>

          <p className="mt-1 text-xs text-secondary/55">
            Organize your course content and video lessons.
          </p>
        </div>

        <div className="rounded-lg bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
          {lectures.length} lessons
          {" · "}
          {formatCourseDuration(totalDurationSeconds)}
        </div>
      </div>

      {/* Mutation feedback */}
      {manager.isBusy && (
        <output className="flex items-center gap-2 text-xs text-secondary/60">
          <LoaderCircleIcon className="size-4 animate-spin" />

          {manager.operation?.type === "reconciling"
            ? "Checking saved curriculum..."
            : "Updating curriculum..."}
        </output>
      )}

      {manager.error && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-100 bg-red-50 p-3">
          <AlertCircleIcon className="size-4 shrink-0 text-red-600" />

          <p className="min-w-0 flex-1 text-xs text-red-700">{manager.error}</p>

          {manager.requiresRefresh && (
            <button
              type="button"
              disabled={manager.isBusy || disabled}
              onClick={() => void manager.refresh()}
              className="text-xs font-medium text-primary hover:underline"
            >
              Refresh curriculum
            </button>
          )}
        </div>
      )}

      {/* Persisted lectures */}
      {lectures.length > 0 ? (
        <div className="space-y-3">
          {lectures.map((lecture, index) => (
            <div key={lecture._id} className="space-y-3">
              <LectureRow
                lecture={lecture}
                index={index}
                totalLectures={lectures.length}
                disabled={isDisabled}
                canDelete={canDelete}
                onUpdate={(input) => manager.updateLecture(lecture._id, input)}
                onMove={(direction) =>
                  void manager.moveLecture(lecture._id, direction)
                }
                onRemove={() => setDeleteId(lecture._id)}
                onPreview={() => setPreviewId(lecture._id)}
                onReplace={() => setReplaceId(lecture._id)}
              />

              {lectureToReplace?._id === lecture._id && (
                <ReplaceLectureVideo
                  title={lecture.title}
                  disabled={isDisabled}
                  uploading={
                    manager.operation?.type === "replacing" &&
                    manager.operation.lectureId === lecture._id
                  }
                  onClose={() => setReplaceId(null)}
                  onReplace={(file) => manager.replaceVideo(lecture._id, file)}
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-200 px-5 py-10 text-center">
          <VideoIcon className="size-8 text-secondary/25" />

          <h3 className="text-sm font-medium">No lectures yet</h3>

          <p className="text-xs text-secondary/50">
            Add your first video lesson below.
          </p>
        </div>
      )}

      {status === "published" && (
        <p className="text-xs text-secondary/50">
          Lecture deletion is unavailable for published courses.
        </p>
      )}

      {/* New lecture */}
      <AddLectureForm
        disabled={isDisabled || isAtCapacity}
        uploading={manager.operation?.type === "creating"}
        onCreate={manager.createLecture}
      />

      {isAtCapacity && (
        <p className="text-xs text-secondary/60">
          Maximum curriculum capacity reached: 200 lectures.
        </p>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={Boolean(lectureToDelete)}
        title="Delete lecture?"
        description="This lecture will be permanently removed from the course."
        itemLabel="Lecture to delete"
        itemName={lectureToDelete?.title}
        confirmLabel="Delete Lecture"
        holdDuration={1500}
        isLoading={manager.isBusy}
        onClose={() => {
          if (!manager.isBusy) {
            setDeleteId(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />

      {/* Authorized playback */}
      {lectureToPreview && (
        <InstructorLecturePreview
          key={lectureToPreview._id}
          courseId={courseId}
          lecture={lectureToPreview}
          onClose={() => setPreviewId(null)}
        />
      )}
    </section>
  );
}
