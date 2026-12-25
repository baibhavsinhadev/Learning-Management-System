import { useEffect } from "react";

import type { EditorActivity } from "../types/editor-activity.types";

import { IDLE_EDITOR_ACTIVITY } from "../types/editor-activity.types";

export default function useEditorActivity(
  activity: EditorActivity,
  onChange?: (activity: EditorActivity) => void,
) {
  const { dirty, busy, uncertain } = activity;

  useEffect(() => {
    onChange?.({
      dirty,
      busy,
      uncertain,
    });
  }, [dirty, busy, uncertain, onChange]);

  useEffect(() => {
    return () => {
      onChange?.(IDLE_EDITOR_ACTIVITY);
    };
  }, [onChange]);
}
