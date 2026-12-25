import type { InstructorCourseDetailDTO } from "@/types";

export function getPublicationRequirements(
  course: InstructorCourseDetailDTO | undefined,
  isDirty: boolean,
) {
  return [
    { id: "draft", label: "Course draft created", completed: Boolean(course) },

    {
      id: "metadata",
      label: "Course information saved",
      completed: Boolean(course) && !isDirty,
    },

    {
      id: "thumbnail",
      label: "Course thumbnail uploaded",
      completed: Boolean(course?.thumbnail),
    },

    {
      id: "curriculum",
      label: "At least one valid video lecture",
      completed:
        Boolean(course?.lectures.length) &&
        Boolean(
          course?.lectures.every(
            (lecture) =>
              lecture.hasVideo &&
              Number.isFinite(lecture.durationSeconds) &&
              lecture.durationSeconds > 0,
          ),
        ),
    },
  ];
}
