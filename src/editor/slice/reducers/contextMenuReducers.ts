import type {
  PayloadAction,
  SliceCaseReducers,
  SliceSelectors,
} from "@reduxjs/toolkit";

import type { Xy } from "../../../utils/vectors/vectors";
import type { EditorRoomItemId } from "../../editorTypes";
import type { LevelEditorState } from "../levelEditorSlice";
import type { OpenRoomId } from "../OpenRoom";
import {
  layoutNodesOfType,
  maybeLayoutNode,
  selectOpenRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState,
} from "../PaneLayout";

/**
 * Clear any open item context menu, in every open room. Guarded so that immer does
 * not register a state change when there is nothing to clear.
 */
export const clearContextMenuInPlace = (state: LevelEditorState) => {
  for (const openRoom of layoutNodesOfType(state.layout, "openRoom")) {
    if (openRoom.contextMenu !== undefined) {
      openRoom.contextMenu = undefined;
    }
  }
};

export const contextMenuReducers = {
  /**
   * open the item context menu in a openRoom at the given position (scaled pixels,
   * in the room's projected screen space - ie, the same space as
   * PointingAt.scrXy)
   */
  openItemContextMenu(
    state,
    {
      payload: { openRoomId, scrXy },
    }: PayloadAction<{ openRoomId: OpenRoomId; scrXy: Xy }>,
  ) {
    const openRoom = maybeLayoutNode(state.layout, openRoomId);
    if (openRoom === undefined) {
      return;
    }
    // only show a context menu when there is a selection to provide context for:
    if (
      selectOpenRoomSelectionJsonItemIdsWithoutEditorGhostSelectionsFromLevelEditorState(
        state,
        openRoomId,
      ).length > 0
    ) {
      openRoom.contextMenu = { type: "selection", scrXy };
    }
  },
  /**
   * open the targets tool's context menu for an item, in an openRoom at the
   * given position (in the same space as PointingAt.scrXy)
   */
  openTargetsToolContextMenu(
    state,
    {
      payload: { openRoomId, scrXy, jsonItemId },
    }: PayloadAction<{
      openRoomId: OpenRoomId;
      scrXy: Xy;
      jsonItemId: EditorRoomItemId;
    }>,
  ) {
    const openRoom = maybeLayoutNode(state.layout, openRoomId);
    if (openRoom === undefined) {
      return;
    }
    openRoom.contextMenu = { type: "targetsTool", scrXy, jsonItemId };
  },
  closeItemContextMenu(state) {
    clearContextMenuInPlace(state);
  },
} satisfies SliceCaseReducers<LevelEditorState>;

export const contextMenuSelectors = {
  selectOpenRoomContextMenu(state: LevelEditorState, openRoomId: OpenRoomId) {
    const openRoom = maybeLayoutNode(state.layout, openRoomId);
    // check the room wasn't closed (in case we have a stale openRoomId reference)
    if (openRoom === undefined) {
      return undefined;
    }
    return openRoom.contextMenu;
  },
} satisfies SliceSelectors<LevelEditorState>;
