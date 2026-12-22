import type { InstructorCourseData } from "@/pages/instructor/InstructorPanel";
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
    <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-zinc-50 transition">
      <div className="flex items-center gap-3">
        <img
          src={course.thumbnail}
          alt={`${course.title} thumbnail`}
          className="w-14 h-10 rounded-md object-cover bg-secondary/5"
        />

        <div>
          <h3 className="text-xs font-medium">{course.title}</h3>

          <div className="flex items-center gap-2 text-[11px] text-secondary/45 mt-0.5">
            <span className="text-primary font-medium">{course.category}</span>

            <span>{course.level}</span>
            <span>{course.lectures?.length || 0} lessons</span>
            <span>{course.enrolledStudents?.length || 0} students</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto">
        <span className="text-xs font-medium mr-2">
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
