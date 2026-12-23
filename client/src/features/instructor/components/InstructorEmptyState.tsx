import { Link } from "react-router-dom";
import {
  ArrowUpRightIcon,
  PlayIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-react";

export default function InstructorEmptyState() {
  return (
    <div className="instructor-empty-state">
      {/* Illustration */}
      <div className="instructor-empty-illustration" aria-hidden="true">
        <div className="instructor-empty-orbit" />

        <div className="instructor-empty-paper instructor-empty-paper-left" />
        <div className="instructor-empty-paper instructor-empty-paper-right" />

        <div className="instructor-empty-course">
          <div className="instructor-empty-thumbnail">
            <div className="instructor-empty-play">
              <PlayIcon className="ml-0.5 size-3.5 fill-primary text-primary" />
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            <div className="h-1 w-3/4 rounded-full bg-indigo-200" />
            <div className="h-1 w-1/2 rounded-full bg-indigo-100" />
          </div>
        </div>

        <div className="instructor-empty-plus">
          <PlusIcon className="size-4" strokeWidth={2.5} />
        </div>

        <SparklesIcon className="absolute top-2 right-3 size-5 text-indigo-300" />

        <SparklesIcon className="absolute bottom-4 left-2 size-3 text-indigo-300" />
      </div>

      {/* Content */}
      <h3 className="instructor-empty-title">Create your first course</h3>

      <p className="instructor-empty-description">
        Share your expertise with learners. Create your first course, add video
        lessons, and start building your learning community.
      </p>

      <Link to="/instructor/editor" className="btn-create-course group">
        <PlusIcon className="size-4" />
        Create New Course
        <ArrowUpRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
      </Link>

      <p className="mt-5 text-[11px] text-secondary/45">
        Your published and draft courses will appear here.
      </p>
    </div>
  );
}
