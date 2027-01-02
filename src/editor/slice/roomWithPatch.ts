import { applyPatch, type Operation } from "fast-json-patch";
import { produce } from "immer";

import type { EditorRoomJson } from "../editorTypes";

/**
 * the room a patch changes `roomJson` into. Items the patch doesn't touch are
 * the same objects as they were
 */
export const roomWithPatch = (
  roomJson: EditorRoomJson,
  patch: Operation[],
): EditorRoomJson =>
  produce(roomJson, (draftRoomJson) => {
    applyPatch(draftRoomJson, patch);
  });
