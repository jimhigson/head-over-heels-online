import { createSelector } from "@reduxjs/toolkit";

import type { EditorThunk } from "../../../../store/store";
import { emptyArray, noopFunction } from "../../../../utils/empty";
import type {
  EditorRoomState,
  EditorUnionOfAllItemInPlayTypes,
} from "../../../editorTypes";
import {
  openTargetsToolItemContextMenu,
  selectCursorRoomId,
  selectTargetsToolTargetedIds,
  selectTool,
  toggleItemAsTargeted,
} from "../../../slice/levelEditorSlice";
import { maybeLayoutNode } from "../../../slice/PaneLayout";
import { isTargetableByTargetsTool } from "../../../targetsTool/isTargetableByTargetsTool";
import { setHoveredItemIfChangedThunk } from "../setHoveredItemIfChangedThunk";
import type { TargetsTool } from "../Tool";
import { TargetsToolButtons } from "../toolButtons/TargetsToolButtons";
import {
  type JsonEditorHighlight,
  type MouseDownParams,
  type MouseLeaveParams,
  type MouseMoveParams,
  type MouseUpParams,
  ToolHandler,
} from "./ToolHandler";

/**
 * the targets tool's controllers and targets, marked as such while their room is
 * the cursor room
 */
const selectTargetsToolJsonEditorHighlights = createSelector(
  [selectTool, selectTargetsToolTargetedIds, selectCursorRoomId],
  (tool, targetedIds, cursorRoomId): readonly JsonEditorHighlight[] => {
    if (import.meta.env.DEV && tool.type !== "targets") {
      throw new Error(
        "targets tool highlights were selected while not using the targets tool",
      );
    }
    const { roomId, controllerItemIds: controllerIds } = tool as TargetsTool;
    if (roomId !== cursorRoomId) {
      return emptyArray;
    }
    return [
      ...controllerIds.map((jsonItemId): JsonEditorHighlight => ({
        jsonItemId,
        type: "controller",
      })),
      ...targetedIds.map((jsonItemId): JsonEditorHighlight => ({
        jsonItemId,
        type: "targeted",
      })),
    ];
  },
);

/**
 * chooses the targets of the targets tool's controllers: clicking an item they
 * can target toggles it as a target. Right-clicking one opens its menu, to
 * target it and choose its options, and right-clicking a controller offers to
 * finish. Only those items are pointable, so there is nothing else to click
 */
export class TargetsToolHandler extends ToolHandler {
  override handleMouseMove({
    openRoomId,
    roomState,
    pointingAt,
  }: MouseMoveParams): EditorThunk {
    return (dispatch, getState) => {
      const openRoom = maybeLayoutNode(
        getState().levelEditor.layout,
        openRoomId,
      );
      // the open room may have been closed or replaced (its pane is going):
      if (openRoom === undefined) {
        return;
      }
      dispatch(
        setHoveredItemIfChangedThunk(
          openRoomId,
          openRoom.editable,
          roomState,
          pointingAt,
        ),
      );
    };
  }

  override handleMouseUp({
    openRoomId,
    roomState,
    pointingAt,
    isClick,
    mouseEvent,
  }: MouseUpParams): EditorThunk {
    if (!isClick) {
      return noopFunction;
    }
    return (dispatch, getState) => {
      const itemId = pointingAt.world?.itemId;
      if (itemId === undefined) {
        return;
      }
      const { jsonItemId } = roomState.items[itemId];
      const tool = selectTool(getState());
      if (jsonItemId === undefined || tool.type !== "targets") {
        return;
      }

      if (mouseEvent.button !== 2) {
        if (!tool.controllerItemIds.includes(jsonItemId)) {
          dispatch(
            toggleItemAsTargeted({
              controllers: {
                roomId: tool.roomId,
                controllerItemIds: tool.controllerItemIds,
              },
              jsonItemId,
              timestamp: Date.now(),
            }),
          );
        }
        return;
      }

      // only controllers and what they can target are pointed at, and all
      // have menus:
      dispatch(
        openTargetsToolItemContextMenu({
          openRoomId,
          scrXy: pointingAt.scrXy,
          jsonItemId,
        }),
      );
    };
  }

  override handleMouseDown(_params: MouseDownParams): EditorThunk {
    // targets are toggled on click, not mouse down:
    return noopFunction;
  }

  override claimsDrag(_params: MouseDownParams) {
    // the targets tool chooses on click, so drags pan the view:
    return false;
  }

  override toolInlineControls() {
    return <TargetsToolButtons />;
  }

  override handleMouseLeave(_params: MouseLeaveParams): EditorThunk {
    // nothing to tidy away on leaving:
    return noopFunction;
  }

  override readonly selectJsonEditorHighlights =
    selectTargetsToolJsonEditorHighlights;

  /**
   * the targets tool points only at its controllers, and what they can target, in
   * its own room - the pointer points through everything else (to anything behind it
   * maybe)
   */
  override isPointableItem(
    item: EditorUnionOfAllItemInPlayTypes,
    tool: TargetsTool,
    room: EditorRoomState,
  ): boolean {
    return (
      room.id === tool.roomId &&
      item.type !== "editorGhost" &&
      item.jsonItemId !== undefined &&
      (tool.controllerItemIds.includes(item.jsonItemId) ||
        isTargetableByTargetsTool(item, tool, room.roomJson))
    );
  }
}
