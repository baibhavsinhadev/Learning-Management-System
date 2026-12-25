import { useRef, useState, type SubmitEvent } from "react";

import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import type {
  CourseFormValues,
  CourseSummaryDTO,
  InstructorCourseDetailDTO,
  LectureMutationResult,
} from "@/types";

import ConfirmDialog from "@/components/ui/confirm-dialog";
import useUnsavedChanges from "@/hooks/use-unsaved-changes";

import { instructorCourseService } from "../../services/instructor-course.service";

import { IDLE_EDITOR_ACTIVITY } from "../types/editor-activity.types";
import { INITIAL_COURSE_FORM } from "../constants/course-editor.constants";
import { getPublicationRequirements } from "../utils/course-publication";

import {
  buildCoursePayload,
  buildCourseUpdatePayload,
  centsToDollars,
  hasMetadataChanges,
  type CourseFormErrors,
} from "../utils/course-editor";

import {
  validateCourseForm,
  getCourseFormErrors,
} from "../validation/course-editor.validation";

import CourseBasics from "./course-basics";
import EditorHeader from "./editor-header";
import ThumbnailUpload from "./thumbnail-upload";
import CurriculumEditor from "./curriculum-editor";
import PublicationReadiness from "./publication-readiness";

import {
  EditorThumbnailOverview,
  EditorCurriculumOverview,
} from "./editor-media-overview";

interface CourseEditorFormProps {
  initialCourse?: InstructorCourseDetailDTO;
}

function toFormValues(course?: InstructorCourseDetailDTO): CourseFormValues {
  if (!course) {
    return { ...INITIAL_COURSE_FORM };
  }

  return {
    title: course.title,
    description: course.description,
    category: course.category,
    level: course.level,
    price: centsToDollars(course.price),
    thumbnail: course.thumbnail ?? "",
  };
}

export default function CourseEditorForm({
  initialCourse,
}: CourseEditorFormProps) {
  const navigate = useNavigate();

  const mutationLockRef = useRef(false);

  const [course, setCourse] = useState(initialCourse);

  const [form, setForm] = useState<CourseFormValues>(() =>
    toFormValues(initialCourse),
  );

  const [savedForm, setSavedForm] = useState<CourseFormValues>(() =>
    toFormValues(initialCourse),
  );

  const [errors, setErrors] = useState<CourseFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);

  const [thumbnailActivity, setThumbnailActivity] =
    useState(IDLE_EDITOR_ACTIVITY);

  const [curriculumActivity, setCurriculumActivity] =
    useState(IDLE_EDITOR_ACTIVITY);

  const isEdit = Boolean(course);
  const isDirty = hasMetadataChanges(form, savedForm);

  const mediaDirty = thumbnailActivity.dirty || curriculumActivity.dirty;
  const mediaBusy = thumbnailActivity.busy || curriculumActivity.busy;

  const mediaUncertain =
    thumbnailActivity.uncertain || curriculumActivity.uncertain;

  const editorBusy = submitting || publishing || mediaBusy;

  const hasUnsavedChanges = isDirty || mediaDirty;
  const requirements = getPublicationRequirements(course, isDirty);

  const canPublish =
    course?.status === "draft" &&
    requirements.every((item) => item.completed) &&
    !mediaDirty &&
    !mediaUncertain &&
    !editorBusy;

  useUnsavedChanges(hasUnsavedChanges || editorBusy || mediaUncertain);

  const handleChange = <K extends keyof CourseFormValues>(
    key: K,
    value: CourseFormValues[K],
  ) => {
    if (mutationLockRef.current) return;

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [key]: undefined,
    }));
  };

  const handleThumbnailUpdated = (updatedCourse: CourseSummaryDTO) => {
    setCourse((previous) => {
      if (!previous || previous._id !== updatedCourse._id) return previous;
      return { ...previous, thumbnail: updatedCourse.thumbnail };
    });

    const thumbnail = updatedCourse.thumbnail ?? "";
    setForm((previous) => ({ ...previous, thumbnail }));
    setSavedForm((previous) => ({ ...previous, thumbnail }));
  };

  const handleCurriculumUpdated = (result: LectureMutationResult) => {
    setCourse((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        lectures: result.lectures,
        lectureCount: result.lectureCount,
        totalDurationSeconds: result.totalDurationSeconds,
      };
    });
  };

  const handleExit = () => {
    if (mutationLockRef.current || editorBusy) return;

    if (
      (hasUnsavedChanges || mediaUncertain) &&
      !window.confirm(
        "Some changes are unsaved or unverified. Leave the editor?",
      )
    ) {
      return;
    }

    navigate("/instructor");
  };

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (mutationLockRef.current || publishing || mediaBusy) return;

    const validationErrors = validateCourseForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please review your course information.");
      return;
    }

    if (course && !isDirty) return;

    mutationLockRef.current = true;
    setSubmitting(true);

    try {
      if (!course) {
        const createdCourse = await instructorCourseService.createCourse(
          buildCoursePayload(form),
        );

        const nextCourse: InstructorCourseDetailDTO = {
          ...createdCourse,
          lectures: [],
          lectureCount: 0,
          totalDurationSeconds: 0,
        };
        const nextForm = toFormValues(nextCourse);

        setForm(nextForm);
        setSavedForm(nextForm);
        setCourse(nextCourse);

        toast.success("Draft created", {
          description: "Your course has been saved successfully.",
        });

        navigate(`/instructor/editor/${nextCourse._id}`, { replace: true });
        return;
      }

      const payload = buildCourseUpdatePayload(form, savedForm);
      if (Object.keys(payload).length === 0) return;

      const updatedCourse = await instructorCourseService.updateCourse(
        course._id,
        payload,
      );

      setCourse((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          title: updatedCourse.title,
          description: updatedCourse.description,
          category: updatedCourse.category,
          level: updatedCourse.level,
          price: updatedCourse.price,
        };
      });

      const savedMetadata = {
        title: updatedCourse.title,
        description: updatedCourse.description,
        category: updatedCourse.category,
        level: updatedCourse.level,
        price: centsToDollars(updatedCourse.price),
      };

      setForm((previous) => ({ ...previous, ...savedMetadata }));
      setSavedForm((previous) => ({ ...previous, ...savedMetadata }));
      setErrors({});

      toast.success("Changes saved", {
        description: "Your course information has been updated.",
      });
    } catch (error: unknown) {
      setErrors(getCourseFormErrors(error));

      toast.error("Unable to save course", {
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      mutationLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handlePublish = async () => {
    if (!course || !canPublish || mutationLockRef.current) {
      return;
    }

    mutationLockRef.current = true;
    setPublishing(true);

    try {
      const updated = await instructorCourseService.publishCourse(course._id);

      setCourse((previous) =>
        previous
          ? {
              ...previous,
              status: updated.status,
              publishedAt: updated.publishedAt,
              updated_at: updated.updated_at,
            }
          : previous,
      );

      setShowPublishDialog(false);

      toast.success("Course published successfully", {
        description: "Your course is now visible in the public catalog.",
      });
    } catch (error: unknown) {
      toast.error("Unable to publish course", {
        description:
          error instanceof Error ? error.message : "Please try again.",
      });

      // A failed response may follow a successful write.
      try {
        const latest = await instructorCourseService.getCourseById(course._id);
        setCourse(latest);

        if (latest.status === "published") {
          setShowPublishDialog(false);
          toast.info("Your course is already published.");
        }
      } catch {
        toast.warning("Refresh the editor to verify publication status.");
      }
    } finally {
      mutationLockRef.current = false;
      setPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-20">
      <ConfirmDialog
        isOpen={showPublishDialog}
        title="Publish course?"
        description="Your course will become visible in the public course catalog."
        itemLabel="Course"
        itemName={course?.title}
        confirmLabel="Publish Course"
        holdDuration={1000}
        isLoading={publishing}
        onClose={() => {
          if (!publishing) setShowPublishDialog(false);
        }}
        onConfirm={handlePublish}
      />

      <EditorHeader
        courseId={course?._id}
        isEdit={isEdit}
        submitting={submitting}
        publishing={publishing}
        isDirty={isDirty}
        mediaDirty={mediaDirty}
        mediaBusy={mediaBusy}
        mediaUncertain={mediaUncertain}
        canPublish={canPublish}
        status={course?.status}
        onExit={handleExit}
        onPublish={() => setShowPublishDialog(true)}
      />

      <form
        id="course-editor-form"
        noValidate
        onSubmit={handleSubmit}
        className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <div className="max-w-3xl space-y-8 lg:col-span-2">
            <CourseBasics
              form={form}
              errors={errors}
              disabled={submitting}
              onChange={handleChange}
            />

            {course ? (
              <CurriculumEditor
                key={course._id}
                courseId={course._id}
                status={course.status}
                lectures={course.lectures}
                totalDurationSeconds={course.totalDurationSeconds}
                disabled={submitting || publishing}
                onUpdated={handleCurriculumUpdated}
                onActivityChange={setCurriculumActivity}
              />
            ) : (
              <EditorCurriculumOverview />
            )}
          </div>

          <aside className="editor-sidebar">
            <PublicationReadiness
              course={course}
              isDirty={isDirty}
              mediaPending={mediaDirty || mediaBusy || mediaUncertain}
            />

            {course ? (
              <ThumbnailUpload
                key={course._id}
                courseId={course._id}
                thumbnail={course.thumbnail}
                status={course.status}
                disabled={submitting || publishing}
                onUpdated={handleThumbnailUpdated}
                onActivityChange={setThumbnailActivity}
              />
            ) : (
              <EditorThumbnailOverview />
            )}
          </aside>
        </div>
      </form>
    </div>
  );
}
