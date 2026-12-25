import { COURSE_COMPLETION_TRANSITIONS } from "../learning-progress.constants.js";

import type { CourseCompletionTransition } from "../learning-progress.types.js";

export function resolveCompletionTransition(
  wasCompleted: boolean,
  isCompleted: boolean,
): CourseCompletionTransition {
  if (!wasCompleted && isCompleted) {
    return COURSE_COMPLETION_TRANSITIONS.COMPLETED;
  }

  if (wasCompleted && !isCompleted) {
    return COURSE_COMPLETION_TRANSITIONS.REOPENED;
  }

  return COURSE_COMPLETION_TRANSITIONS.NONE;
}
