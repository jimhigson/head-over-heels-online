import type { EditorJsonItemUnion } from "../../editorTypes";
import { editCursorRoomWithUndoInPlace } from "../inPlaceMutators/editRoomWithUndoInPlace";
import {
  selectCurrentCommittedRoomJsonFromLevelEditorState,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState,
} from "../levelEditorSelectors";
import type { LevelEditorState } from "../levelEditorSlice";
import type { UndoItemEntry } from "./undoDescription";

/**
 * Apply an in-place change to every selected item: runs `mutate` on each, as
 * one undo step (labelled `verb`). The shared body of the per-config-property
 * reducers.
 */
export const mutateSelectedItemsInPlace = (
  state: LevelEditorState,
  { verb, timestamp }: { verb: string; timestamp: number },
  mutate: (item: EditorJsonItemUnion) => void,
) => {
  const roomJson = selectCurrentCommittedRoomJsonFromLevelEditorState(state);

  const items: UndoItemEntry[] =
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState(
      state,
    ).map((jsonItemId) => [
      { jsonItemId, whichEditorGhost: undefined },
      roomJson.items[jsonItemId],
    ]);
  editCursorRoomWithUndoInPlace(
    state,
    { kind: "itemAction", verb, items },
    timestamp,
    () => {
      for (const id of selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState(
        state,
      )) {
        const item = roomJson.items[id];
        if (item !== undefined) {
          mutate(item);
        }
      }
    },
  );
};
