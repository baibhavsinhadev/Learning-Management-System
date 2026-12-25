import { useCallback } from "react";

import useApiQuery from "@/hooks/use-api-query";
import { lectureService } from "@/features/lectures/services/lecture.service";

export default function useLecturePlayback(
  courseId: string,
  lectureId: string,
  authScope: string,
) {
  const fetchPlayback = useCallback(
    (signal: AbortSignal) =>
      lectureService.getPlayback(courseId, lectureId, signal),
    [courseId, lectureId],
  );

  const query = useApiQuery(
    JSON.stringify(["lecture-playback", courseId, lectureId, authScope]),
    fetchPlayback,
  );

  return {
    playback: query.data,
    loading: query.loading,
    error: query.error,
    refreshPlayback: query.refetch,
  };
}
