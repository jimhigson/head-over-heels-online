import type { EditorRoomItemId } from "../editorTypes";

/**
 * how the json editor marks an item, in the gutter beside its json
 */
export type JsonEditorHighlightType = "selected" | "targeted" | "targeter";

/**
 * an item the json editor marks
 */
export type JsonEditorHighlight = {
  jsonItemId: EditorRoomItemId;
  type: JsonEditorHighlightType;
};
