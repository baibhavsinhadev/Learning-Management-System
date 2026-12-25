import {
  CheckCircle2Icon,
  CircleIcon,
  GlobeIcon,
  ExternalLinkIcon,
} from "lucide-react";

import { Link } from "react-router-dom";

import type { InstructorCourseDetailDTO } from "@/types";

import { getPublicationRequirements } from "../utils/course-publication";

interface PublicationReadinessProps {
  course?: InstructorCourseDetailDTO;
  isDirty: boolean;
  mediaPending?: boolean;
}

export default function PublicationReadiness({
  course,
  isDirty,
  mediaPending = false,
}: PublicationReadinessProps) {
  const requirements = getPublicationRequirements(course, isDirty);
  const completed = requirements.filter((item) => item.completed).length;
  const percentage = Math.round((completed / requirements.length) * 100);
  const isPublished = course?.status === "published";

  return (
    <section className="publication-card">
      <div className="flex items-center gap-3">
        <div className="publication-icon">
          <GlobeIcon className="size-5" />
        </div>

        <div>
          <h2 className="text-sm font-semibold">Publication Readiness</h2>

          <p className="mt-0.5 text-xs text-secondary/50">
            Prepare your course for students.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Requirements completed</span>

          <span className="text-sm font-semibold text-primary">
            {percentage}%
          </span>
        </div>

        <progress
          value={completed}
          max={requirements.length}
          aria-label="Publication readiness"
          className="publication-progress"
        />
      </div>

      <ul className="space-y-3">
        {requirements.map((item) => (
          <li key={item.id} className="flex items-center gap-2.5 text-xs">
            {item.completed ? (
              <CheckCircle2Icon className="size-4 shrink-0 text-primary" />
            ) : (
              <CircleIcon className="size-4 shrink-0 text-zinc-300" />
            )}

            <span
              className={
                item.completed ? "text-secondary" : "text-secondary/50"
              }
            >
              {item.label}
            </span>
          </li>
        ))}
      </ul>

      {mediaPending && (
        <p className="text-xs text-amber-600">
          Finish or discard pending media and curriculum changes before
          publishing.
        </p>
      )}

      {isPublished && course ? (
        <Link to={`/courses/${course._id}`} className="publication-view-link">
          View Published Course
          <ExternalLinkIcon className="size-3.5" />
        </Link>
      ) : (
        <p className="border-t border-zinc-100 pt-3 text-xs text-secondary/50">
          {percentage === 100 && !mediaPending
            ? "Your course is ready to publish."
            : "Complete all requirements to publish your course."}
        </p>
      )}
    </section>
  );
}
