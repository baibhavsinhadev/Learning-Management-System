import { USER_ROLES } from "#app/constants/roles.constants";

import { COURSE_STATUSES } from "#app/modules/courses/course.constants";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import type {
  ICourseLecture,
  LecturePlaybackSource,
} from "../lecture.types.js";

export type LecturePlaybackAccess =
  "owner" | "free_preview" | "enrolled" | "hidden" | "forbidden";

export function resolveLecturePlaybackAccess(
  course: LecturePlaybackSource,
  lecture: ICourseLecture,
  auth?: AuthenticationContext,
  hasActiveEnrollment = false,
): LecturePlaybackAccess {
  const isOwner =
    auth?.user.role === USER_ROLES.INSTRUCTOR &&
    auth.userId === course.instructor.toString();

  if (isOwner) return "owner";
  if (course.status !== COURSE_STATUSES.PUBLISHED) return "hidden";
  if (lecture.freePreview === true) return "free_preview";

  if (auth?.user.role === USER_ROLES.STUDENT && hasActiveEnrollment) {
    return "enrolled";
  }

  return "forbidden";
}
