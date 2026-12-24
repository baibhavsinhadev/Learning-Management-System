import { delay } from "@/lib/mock-request";
import type { CourseFormValues, LectureDraft } from "@/types";
import type { SubmitEvent } from "react";

import { useEffect, useRef, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { courseService } from "@/features/courses/services/course.service";
import useAuth from "@/hooks/use-auth";

import CourseBasics from "./components/course-basics";
import CurriculumEditor from "./components/curriculum-editor";
import EditorHeader from "./components/editor-header";
import ThumbnailUpload from "./components/thumbnail-upload";
import CourseEditorSkeleton from "./components/course-editor-skeleton.tsx";

const INITIAL_FORM: CourseFormValues = {
  title: "",
  description: "",
  category: "",
  level: "Beginner",
  price: 0,
  thumbnail: "",
};

export default function CourseEditorPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, isAuthLoading } = useAuth();

  const isEdit = Boolean(courseId);
  const uploadedUrlsRef = useRef<Set<string>>(new Set());
  const navigate = useNavigate();

  const [form, setForm] = useState<CourseFormValues>(INITIAL_FORM);
  const [lectures, setLectures] = useState<LectureDraft[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  useEffect(() => {
    const urls = uploadedUrlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    if (isAuthLoading) return;

    // Authentication check
    if (!user) {
      toast.info("Sign in required", {
        id: "editor-auth-required",
        description: "Please sign in to access the course editor.",
      });

      navigate("/", { replace: true });
      return;
    }

    // Authorization check
    if (user.role !== "instructor" && user.role !== "admin") {
      toast.warning("Access restricted", {
        id: "editor-access-restricted",
        description:
          "Only instructors and administrators can create or edit courses.",
      });

      navigate("/", { replace: true });
      return;
    }

    // Create mode
    if (!courseId) {
      setForm({ ...INITIAL_FORM });
      setLectures([]);
      setLoading(false);
      return;
    }

    let isActive = true;

    // Edit mode
    const fetchCourse = async () => {
      setLoading(true);

      try {
        const course = await courseService.getCourseById(courseId);

        if (!isActive) return;

        // Course not found
        if (!course) {
          toast.error("Course not found", {
            id: "editor-course-not-found",
            description:
              "The course you are trying to edit does not exist or is no longer available.",
          });

          navigate("/instructor", { replace: true });
          return;
        }

        // Populate form
        setForm({
          title: course.title,
          description: course.description,
          category: course.category,
          level: course.level,
          price: course.price,
          thumbnail: course.thumbnail,
        });

        // Populate lectures
        setLectures(
          course.lectures.map((lecture) => ({
            ...lecture,
          })),
        );
      } catch {
        if (!isActive) return;

        toast.error("Unable to load course", {
          id: "editor-fetch-failed",
          description: "Something went wrong. Please try again.",
        });

        navigate("/instructor", { replace: true });
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    void fetchCourse();
    return () => {
      isActive = false;
    };
  }, [courseId, user, isAuthLoading, navigate]);

  const handleUpload = async (
    file: File,
    type: "thumbnail" | "video",
  ): Promise<string | null> => {
    const setUploading =
      type === "thumbnail" ? setUploadingThumbnail : setUploadingVideo;

    setUploading(true);

    try {
      // Simulate an API upload
      await delay(2000);

      // Generate a temporary local media URL
      const url = URL.createObjectURL(file);

      uploadedUrlsRef.current.add(url);

      return url;
    } catch {
      toast.error("Upload failed", {
        description: "Something went wrong. Please try again.",
      });

      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleChange = <K extends keyof CourseFormValues>(
    key: K,
    value: CourseFormValues[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const releaseMediaUrl = (url: string) => {
    if (!uploadedUrlsRef.current.has(url)) return;

    URL.revokeObjectURL(url);
    uploadedUrlsRef.current.delete(url);
  };

  const handleThumbnailUpload = async (file: File) => {
    const url = await handleUpload(file, "thumbnail");

    if (!url) return;

    // Release the previous temporary thumbnail
    releaseMediaUrl(form.thumbnail);

    handleChange("thumbnail", url);

    toast.success("Thumbnail updated", {
      description: "Your course thumbnail is ready.",
    });
  };

  const handleThumbnailRemove = () => {
    if (uploadingThumbnail) return;

    releaseMediaUrl(form.thumbnail);
    handleChange("thumbnail", "");
  };

  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();
    if (submitting || uploadingThumbnail || uploadingVideo) return;
    if (!form.title.trim()) {
      toast.error("Course title is required");
      return;
    }

    if (!form.description.trim()) {
      toast.error("Course description is required");
      return;
    }

    if (!form.category.trim()) {
      toast.error("Course category is required");
      return;
    }

    if (!form.thumbnail) {
      toast.error("Please provide a course thumbnail");
      return;
    }

    if (lectures.length === 0) {
      toast.error("Atleast one lecture is required");
      return;
    }

    setSubmitting(false);
  };

  if (isAuthLoading || loading) {
    return <CourseEditorSkeleton />;
  }

  if (!user || (user.role !== "instructor" && user.role !== "admin")) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      <EditorHeader isEdit={isEdit} submitting={submitting} />

      <form
        id="course-editor-form"
        onSubmit={handleSubmit}
        className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <div className="max-w-3xl space-y-8 lg:col-span-2">
            <CourseBasics form={form} onChange={handleChange} />
            <CurriculumEditor
              lectures={lectures}
              uploadingVideo={uploadingVideo}
              onChange={setLectures}
              onUploadVideo={(file) => handleUpload(file, "video")}
            />
          </div>

          <aside className="editor-sidebar">
            <ThumbnailUpload
              thumbnail={form.thumbnail}
              uploading={uploadingThumbnail}
              onUpload={handleThumbnailUpload}
              onRemove={handleThumbnailRemove}
            />
          </aside>
        </div>
      </form>
    </div>
  );
}
