import type { InstructorCourseData } from "@/pages/instructor/instructor-panel";
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router-dom";

interface CourseItemRowProps {
  course: InstructorCourseData;
  onDeleteCourse: (courseId: string) => void;
}

export default function CourseItemRow({
  course,
  onDeleteCourse,
}: CourseItemRowProps) {
  return (
    <div className="flex flex-col items-start justify-between gap-4 p-4 transition hover:bg-zinc-50 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3">
        <img
          src={course.thumbnail}
          alt={`${course.title} thumbnail`}
          className="h-10 w-14 rounded-md bg-secondary/5 object-cover"
        />

        <div>
          <h3 className="text-xs font-medium">{course.title}</h3>

          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-secondary/45">
            <span className="font-medium text-primary">{course.category}</span>

            <span>{course.level}</span>
            <span>{course.lectures?.length || 0} lessons</span>
            <span>{course.enrolledStudents?.length || 0} students</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto">
        <span className="mr-2 text-xs font-medium">
          {course.price === 0 ? "FREE" : `$${course.price}`}
        </span>

        <Link
          to={`/instructor/editor/${course._id}`}
          className="btn-nav-icon"
          title="Edit Course"
        >
          <PencilIcon className="size-4" />
        </Link>

        <Link
          to={`/courses/${course._id}`}
          className="btn-nav-icon"
          title="View Public Page"
        >
          <EyeIcon className="size-4" />
        </Link>

        <button
          onClick={() => onDeleteCourse(course._id)}
          className="btn-delete"
          title="Delete Course"
        >
          <Trash2Icon className="size-4" />
        </button>
      </div>
    </div>
  );
}
