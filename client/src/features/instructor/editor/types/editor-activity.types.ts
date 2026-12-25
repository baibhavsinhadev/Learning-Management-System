export interface EditorActivity {
  dirty: boolean;
  busy: boolean;
  uncertain: boolean;
}

export const IDLE_EDITOR_ACTIVITY: EditorActivity = {
  dirty: false,
  busy: false,
  uncertain: false,
};
