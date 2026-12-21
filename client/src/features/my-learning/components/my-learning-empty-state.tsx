import { Link } from "react-router-dom";
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  CompassIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-react";

export default function MyLearningEmptyState() {
  return (
    <div className="learning-empty-state">
      {/* Illustration */}
      <div className="learning-empty-illustration" aria-hidden="true">
        <div className="learning-empty-orbit" />

        <div className="learning-empty-paper learning-empty-paper-left" />
        <div className="learning-empty-paper learning-empty-paper-right" />

        <div className="learning-empty-book">
          <BookOpenIcon className="size-9" strokeWidth={1.5} />
        </div>

        <div className="learning-empty-plus">
          <PlusIcon className="size-4" strokeWidth={2.5} />
        </div>

        <SparklesIcon className="absolute top-2 right-3 size-5 text-indigo-300" />

        <SparklesIcon className="absolute bottom-4 left-2 size-3 text-indigo-300" />
      </div>

      {/* Content */}
      <h2 className="learning-empty-title">
        Your learning journey starts here
      </h2>

      <p className="learning-empty-description">
        You haven't enrolled in any courses yet. Explore our courses, discover
        new skills, and start learning at your own pace.
      </p>

      <Link to="/courses" className="btn-cta-primary group">
        <CompassIcon className="size-4" />
        Explore Courses
        <ArrowUpRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>

      <p className="mt-5 text-[11px] text-secondary/45">
        Your enrolled courses will appear here.
      </p>
    </div>
  );
}
