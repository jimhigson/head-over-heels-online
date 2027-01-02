import { current } from "@reduxjs/toolkit";
import { compare } from "fast-json-patch";
import { castDraft } from "immer";
import type { Except } from "type-fest";

import { entries } from "../../../utils/entries";
import type { EditorRoomId, EditorRoomJson } from "../../editorTypes";
import { selectCursorRoomIdFromLevelEditorState } from "../levelEditorSelectors";
import type { LevelEditorState } from "../levelEditorSlice";
import type { RoomUndoHistory, UndoEntry } from "../reducers/undoReducers";
import { roomWithPatch } from "../roomWithPatch";

export const roomHistory = (
  state: LevelEditorState,
  roomId: EditorRoomId = selectCursorRoomIdFromLevelEditorState(state),
): RoomUndoHistory => {
  state.history[roomId] ??= { undo: [], redo: [] };
  return state.history[roomId];
};

/**
 * how an edit is undone: as one step, in each of these rooms
 */
export type UndoStep = Except<UndoEntry, "patch"> & {
  roomIds: EditorRoomId[];
};

/**
 * Make an edit that changes rooms. Every change to a room already in the
 * campaign has to be made through this, since the patches in a room's undo
 * history only apply to the exact room they were made from. After a change
 * made any other way, undoing in that room throws, or gives the wrong room.
 *
 * In a room the edit isn't an undo step in, stepping either way through the
 * history leads to the same rooms as it did before the edit. Undoing the
 * room's newest step takes the edit back too, and redoing it brings both back.
 */
export const editRoomsInPlace = <EditResult>(
  state: LevelEditorState,
  /**
   * makes the edit. Nothing in it can add to the undo history, so any pending
   * nudges it would commit have to be committed first
   */
  edit: () => EditResult,
  undoStep?: UndoStep,
): EditResult => {
  const roomsBefore = current(castDraft(state)).campaignInProgress.rooms;
  const editResult = edit();
  const {
    campaignInProgress: { rooms: roomsAfter },
    history,
  } = current(castDraft(state));

  for (const [roomId, roomUndoHistory] of entries(history)) {
    const roomBefore = roomsBefore[roomId] as EditorRoomJson;
    const roomAfter = roomsAfter[roomId] as EditorRoomJson | undefined;
    if (roomAfter === undefined) {
      // a room added later can be given the same id:
      delete state.history[roomId];
      continue;
    }
    if (roomAfter === roomBefore || undoStep?.roomIds.includes(roomId)) {
      continue;
    }
    for (const direction of ["undo", "redo"] as const) {
      const maybeNextEntry = roomUndoHistory[direction].at(-1);
      if (maybeNextEntry !== undefined) {
        // only the next step each way is from the room as it is now:
        state.history[roomId][direction].at(-1)!.patch = compare(
          roomAfter,
          roomWithPatch(roomBefore, maybeNextEntry.patch),
        );
      }
    }
  }

  if (undoStep !== undefined) {
    const { roomIds, ...undoEntry } = undoStep;
    for (const roomId of roomIds) {
      const { undo, redo } = roomHistory(state, roomId);
      // remove any 'redo' state that is now invalid since we forked to a new branch
      redo.length = 0;
      undo.push({
        ...undoEntry,
        patch: compare(roomsAfter[roomId], roomsBefore[roomId]),
      });
    }
    state.hoveredUndoIndex = 0;
  }

  return editResult;
};
