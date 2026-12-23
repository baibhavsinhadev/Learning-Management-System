import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { DUMMY_COURSES } from "@/assets/assets";
import useAuth from "@/hooks/use-auth";
import type { LectureData } from "./instructor-panel";
import EditorHeader from "@/features/instructor/editor/components/editor-header";
import CourseBasics from "@/features/instructor/editor/components/course-basics";
import CurriculamEditor from "@/features/instructor/editor/components/curriculam-editor";
import ThumbnailUpload from "@/features/instructor/editor/components/thumbnail-upload";

export interface FormState {
  title: string;
  description: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: number;
  thumbnail: string;
}

const INITIAL_FORM: FormState = {
  title: "",
  description: "",
  category: "",
  level: "Beginner",
  price: 0,
  thumbnail: "",
};

export default function CourseEditor() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, isAuthLoading } = useAuth();

  const isEdit = Boolean(courseId);
  const uploadedUrlsRef = useRef<Set<string>>(new Set());
  const navigate = useNavigate();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [lectures, setLectures] = useState<LectureData[]>([]);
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

    // Edit mode
    setLoading(true);

    const timeout = window.setTimeout(() => {
      const course = DUMMY_COURSES.find((course) => course._id === courseId);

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
        level: course.level as FormState["level"],
        price: course.price,
        thumbnail: course.thumbnail,
      });

      // Populate lectures
      setLectures(
        (course.lectures ?? []).map((lecture) => ({
          ...lecture,
        })),
      );

      setLoading(false);
    }, 500);

    return () => window.clearTimeout(timeout);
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
      await new Promise<void>((resolve) => window.setTimeout(resolve, 2000));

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

  const handleChange = <K extends keyof FormState>(
    key: K,
    value: FormState[K],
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

  const handleSubmit = (event: any) => {
    event.preventDefault();
    if (!form.title.trim()) return toast.error("Course title is required");

    if (!form.description.trim())
      return toast.error("Course description is required");

    if (!form.category.trim())
      return toast.error("Course category is required");

    if (!form.thumbnail)
      return toast.error("Please provide a course thumbnail");

    if (lectures.length === 0)
      return toast.error("Atleast one lecture is required");

    setSubmitting(false);
  };

  if (isAuthLoading || loading) {
    return <div>Loading course editor...</div>;
  }

  if (!user || (user.role !== "instructor" && user.role !== "admin")) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      <EditorHeader
        isEdit={isEdit}
        submitting={submitting}
        onSubmit={handleSubmit}
      />

      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <div className="max-w-3xl space-y-8 lg:col-span-2">
            <CourseBasics form={form} onChange={handleChange} />
            <CurriculamEditor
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
