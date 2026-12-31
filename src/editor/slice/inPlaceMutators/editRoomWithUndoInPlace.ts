import type { EditorRoomId } from "../../editorTypes";
import { selectCursorRoomIdFromLevelEditorState } from "../levelEditorSelectors";
import type { LevelEditorState } from "../levelEditorSlice";
import type { UndoDescription } from "../reducers/undoDescription";
import { commitPendingNudgeInPlace } from "./commitPendingNudgeInPlace";
import { editRoomsInPlace } from "./editRoomsInPlace";

/**
 * make an edit that is one undo step in a room, not necessarily the current
 * one - after committing any nudges still being previewed, which come first.
 * It is a step even if it changes nothing. The edit can change other rooms
 * too, but isn't a step in those
 */
export const editRoomWithUndoInPlace = (
  state: LevelEditorState,
  roomId: EditorRoomId,
  description: UndoDescription,
  timestamp: number,
  /**
   * makes the edit
   */
  edit: () => void,
) => {
  commitPendingNudgeInPlace(state);
  editRoomsInPlace(state, edit, {
    roomIds: [roomId],
    description,
    timestamp,
    link: undefined,
  });
};

/**
 * make an edit that is one undo step in the cursor room
 */
export const editCursorRoomWithUndoInPlace = (
  state: LevelEditorState,
  description: UndoDescription,
  timestamp: number,
  /**
   * makes the edit
   */
  edit: () => void,
) =>
  editRoomWithUndoInPlace(
    state,
    selectCursorRoomIdFromLevelEditorState(state),
    description,
    timestamp,
    edit,
  );
