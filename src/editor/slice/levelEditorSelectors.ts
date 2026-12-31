import { createSelector } from "@reduxjs/toolkit";
import nanoEqual from "nano-equal";

import { roomVerticalLink } from "../../model/RoomJson";
import type { EditorRootState } from "../../store/store";
import { emptyArray } from "../../utils/empty";
import { keysIter } from "../../utils/entries";
import type { DirectionZ } from "../../utils/vectors/vectors";
import type {
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../editorTypes";
import { jsonItemsWithEdits } from "./jsonItemsWithEdits";
import type {
  LevelEditorState,
  PreviewedRoomItemEdits,
} from "./levelEditorSlice";
import type { OpenRoomId } from "./OpenRoom";
import {
  maybeLayoutNode,
  selectActiveCursorRoomEditingOpenRoomFromLevelEditorState,
  selectFrontOpenRoomFromLevelEditorState,
  selectOpenRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState,
} from "./PaneLayout";
import type { HistoryDirection, UndoEntry } from "./reducers/undoReducers";
import { roomWithPatch } from "./roomWithPatch";
import type { SelectionEntry } from "./SelectionEntry";

/** whether the campaign being edited differs from as last saved (or loaded) */
export const selectCampaignHasUnsavedChangesFromLevelEditorState = ({
  remoteCampaign,
  campaignInProgress,
}: LevelEditorState) => !nanoEqual(remoteCampaign, campaignInProgress);

/**
 * the cursor room's open room, in the focused pane's front tab
 */
export const selectCursorRoomFromLevelEditorState = (state: LevelEditorState) =>
  selectFrontOpenRoomFromLevelEditorState(state);

export const selectCursorRoomIdFromLevelEditorState = (
  state: LevelEditorState,
) => selectCursorRoomFromLevelEditorState(state).roomId;

export const selectCursorSubRoomIdFromLevelEditorState = (
  state: LevelEditorState,
) => selectCursorRoomFromLevelEditorState(state).subRoomId;

export const selectCurrentCommittedRoomJsonFromLevelEditorState = (
  state: LevelEditorState,
) =>
  state.campaignInProgress.rooms[
    selectCursorRoomIdFromLevelEditorState(state)
  ] as EditorRoomJson;

/** the vertical (up/down) link of the current cursor sub-room, if any */
export const selectCursorSubRoomVerticalLink = (
  state: LevelEditorState,
  direction: DirectionZ,
): { room: EditorRoomId; subRoom?: string } | undefined =>
  roomVerticalLink(
    selectCurrentCommittedRoomJsonFromLevelEditorState(state),
    direction,
    selectCursorSubRoomIdFromLevelEditorState(state),
  );

export const selectRoomFromLevelEditorState = (
  state: LevelEditorState,
  roomId: EditorRoomId,
) => state.campaignInProgress.rooms[roomId] as EditorRoomJson | undefined;

/**
 * the room an open room shows - undefined once the open room is closed
 */
export const selectOpenRoomRoomJsonFromLevelEditorState = (
  state: LevelEditorState,
  openRoomId: OpenRoomId,
): EditorRoomJson | undefined => {
  const openRoom = maybeLayoutNode(state.layout, openRoomId);
  return openRoom === undefined ? undefined : (
      selectRoomFromLevelEditorState(state, openRoom.roomId)
    );
};

/**
 * the json items selected themselves in an open room, with their ids, leaving
 * out selected editor ghosts
 */
export const selectOpenRoomSelectedJsonItemsFromLevelEditorState =
  createSelector(
    [
      selectOpenRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState,
      selectOpenRoomRoomJsonFromLevelEditorState,
    ],
    (
      jsonItemIds,
      roomJson,
    ): Array<readonly [EditorRoomItemId, EditorJsonItemUnion]> =>
      roomJson === undefined ? emptyArray : (
        jsonItemIds
          .map(
            (jsonItemId) => [jsonItemId, roomJson.items[jsonItemId]] as const,
          )
          .filter(([, jsonItem]) => jsonItem !== undefined)
      ),
  );

/**
 * whether the room differs from its last saved version (or has never been
 * saved) - memoised per room, on its json and its saved json
 */
export const selectRoomHasUnsavedChangesFromLevelEditorState = createSelector(
  [
    (state: LevelEditorState, roomId: EditorRoomId) =>
      state.remoteCampaign?.rooms[roomId],
    (state: LevelEditorState, roomId: EditorRoomId) =>
      state.campaignInProgress.rooms[roomId],
  ],
  (savedRoom, room): boolean =>
    // untouched rooms keep their identity, so the deep compare is only for edited ones:
    savedRoom !== room && !nanoEqual(savedRoom, room),
);

export const selectItemInLevelEditorState = (
  state: LevelEditorState,
  itemId: EditorRoomItemId,
  /** if not given, uses the cursor room */
  roomId?: EditorRoomId,
) =>
  state.campaignInProgress.rooms[
    roomId ?? selectCursorRoomIdFromLevelEditorState(state)
  ]?.items[itemId] as EditorJsonItemUnion | undefined;

/**
 * what is selected in the cursor room, editor ghosts and all. Empty unless the active
 * open room is the front tab's
 */
export const selectCursorRoomSelectionFromLevelEditorState = (
  state: LevelEditorState,
): SelectionEntry[] =>
  selectActiveCursorRoomEditingOpenRoomFromLevelEditorState(state)?.selection ??
  emptyArray;

/**
 * the json items selected themselves in the cursor room - the selection that
 * commands act on - leaving out selected editor ghosts
 */
export const selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState =
  createSelector([selectCursorRoomSelectionFromLevelEditorState], (selection) =>
    selection
      .filter(({ whichEditorGhost }) => whichEditorGhost === undefined)
      .map(({ jsonItemId }) => jsonItemId),
  );

/**
 * the json items selected in the cursor room, themselves or through one of
 * their editor ghosts - each once
 */
export const selectCursorRoomSelectionJsonItemIdsIncludingEditorGhostOwnersFromLevelEditorState =
  createSelector([selectCursorRoomSelectionFromLevelEditorState], (selection) =>
    Array.from(new Set(selection.map(({ jsonItemId }) => jsonItemId))),
  );

/**
 * the json ids of items that exist only as an uncommitted preview - ie, the
 * item tool's ghost under the cursor, which the room is rendered with but which
 * has not been added to the room proper. Previewed edits to items that already
 * exist (a drag, a nudge) are not in here: those items are still part of the
 * room, just in a different place
 */
export const selectPreviewOnlyJsonItemIds = createSelector(
  [
    (state: EditorRootState, roomId: EditorRoomId) =>
      selectPendingEditsToRoom(state, roomId),
    (state: EditorRootState, roomId: EditorRoomId) =>
      state.levelEditor.campaignInProgress.rooms[roomId] as EditorRoomJson,
  ],
  (pendingEdits, committedRoomJson): ReadonlySet<EditorRoomItemId> =>
    new Set(
      keysIter(
        (pendingEdits ?? {}) as Partial<Record<EditorRoomItemId, unknown>>,
      ).filter(
        (jsonItemId) => committedRoomJson.items[jsonItemId] === undefined,
      ),
    ),
);

/**
 * the pending edits to this room, if they touch it
 */
const selectPendingEditsToRoom = (
  state: EditorRootState,
  roomId: EditorRoomId,
): PreviewedRoomItemEdits | undefined =>
  state.levelEditor.pendingEdits?.edits[roomId];

const hoveredHistoryDirection = ({
  hoveredUndoIndex,
}: LevelEditorState): HistoryDirection =>
  hoveredUndoIndex > 0 ? "undo" : "redo";

/**
 * a room's history in the direction being hovered, empty if it has none
 */
const selectHoveredUndoStack = (
  { levelEditor: levelEditorState }: EditorRootState,
  roomId: EditorRoomId,
): UndoEntry[] =>
  levelEditorState.history[roomId]?.[
    hoveredHistoryDirection(levelEditorState)
  ] ?? emptyArray;

/**
 * how many steps of a room's history undoing (or redoing) to the hovered entry
 * would take. The history hovered is the cursor room's, and other rooms take
 * each step whose link is their own next step
 */
const selectHoveredUndoStepCount = (
  state: EditorRootState,
  roomId: EditorRoomId,
): number => {
  const { hoveredUndoIndex } = state.levelEditor;
  if (hoveredUndoIndex === 0) {
    return 0;
  }
  const cursorRoomId = selectCursorRoomIdFromLevelEditorState(
    state.levelEditor,
  );
  const cursorStack = selectHoveredUndoStack(state, cursorRoomId);
  // the hovered entry is the oldest stepped through:
  const hoveredEntryIndex = Math.abs(hoveredUndoIndex) - 1;
  if (hoveredEntryIndex >= cursorStack.length) {
    throw new Error(
      `hoveredUndoIndex ${hoveredUndoIndex} out of bounds for ${hoveredHistoryDirection(state.levelEditor)} stack of length ${cursorStack.length} for room ${cursorRoomId}`,
    );
  }
  if (roomId === cursorRoomId) {
    return cursorStack.length - hoveredEntryIndex;
  }

  const roomStack = selectHoveredUndoStack(state, roomId);
  let stepCount = 0;
  for (
    let cursorIndex = cursorStack.length - 1;
    cursorIndex >= hoveredEntryIndex;
    cursorIndex--
  ) {
    const { link } = cursorStack[cursorIndex];
    const roomNextEntry = roomStack.at(-1 - stepCount);
    if (link !== undefined && roomNextEntry?.link?.id === link.id) {
      stepCount++;
    }
  }
  return stepCount;
};

/**
 * a room as undoing (or redoing) to the hovered entry of the cursor room's
 * history would leave it. Undefined if that wouldn't step it
 */
const selectHoveredUndoRoom = createSelector(
  [
    (state: EditorRootState, roomId: EditorRoomId) =>
      selectRoomFromLevelEditorState(state.levelEditor, roomId),
    selectHoveredUndoStack,
    selectHoveredUndoStepCount,
  ],
  (roomJson, undoStack, stepCount): EditorRoomJson | undefined => {
    if (roomJson === undefined || stepCount === 0) {
      return undefined;
    }
    let steppedRoomJson = roomJson;
    for (let step = 1; step <= stepCount; step++) {
      steppedRoomJson = roomWithPatch(
        steppedRoomJson,
        undoStack[undoStack.length - step].patch,
      );
    }
    return steppedRoomJson;
  },
);

/**
 * a room json with temporary previews on top of it: the undo history being
 * scrubbed to, if any, otherwise the pending edits
 */
const roomJsonWithPreviews = (
  roomJson: EditorRoomJson,
  pendingEdits: PreviewedRoomItemEdits | undefined,
  hoveredUndoRoom: EditorRoomJson | undefined,
): EditorRoomJson => {
  if (hoveredUndoRoom !== undefined) {
    return hoveredUndoRoom;
  }

  if (pendingEdits === undefined) {
    return roomJson;
  }

  return {
    ...roomJson,
    items: jsonItemsWithEdits(roomJson.items, pendingEdits),
  };
};

/**
 * gets the current editing room json with temporary previews applied on
 * top of it
 */
export const selectCurrentEditingRoomJsonWithPreviews = createSelector(
  [
    (state: EditorRootState) =>
      selectCurrentCommittedRoomJsonFromLevelEditorState(state.levelEditor),
    (state: EditorRootState) =>
      selectPendingEditsToRoom(
        state,
        selectCursorRoomIdFromLevelEditorState(state.levelEditor),
      ),
    (state: EditorRootState) =>
      selectHoveredUndoRoom(
        state,
        selectCursorRoomIdFromLevelEditorState(state.levelEditor),
      ),
  ],
  roomJsonWithPreviews,
);

/**
 * any room's json with temporary previews on top of it - the pending edits
 * when they are to that room, and the undo history being scrubbed to: the
 * cursor room's, and in any other room the steps linked to it. Undefined for
 * a room no longer in the campaign. Memoised per room
 */
export const selectRoomJsonWithPreviews = createSelector(
  [
    (state: EditorRootState, roomId: EditorRoomId) =>
      state.levelEditor.campaignInProgress.rooms[roomId] as
        EditorRoomJson | undefined,
    selectPendingEditsToRoom,
    selectHoveredUndoRoom,
  ],
  (roomJson, pendingEdits, hoveredUndoRoom): EditorRoomJson | undefined =>
    roomJson === undefined ? undefined : (
      roomJsonWithPreviews(roomJson, pendingEdits, hoveredUndoRoom)
    ),
);
