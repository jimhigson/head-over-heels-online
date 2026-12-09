import type { EditorRootState, EditorThunk } from "../../../../store/store";
import { noopFunction } from "../../../../utils/empty";
import {
  openTargetsToolContextMenu,
  selectTargetsToolTargeting,
  toggleTargetOfTargeters,
} from "../../../slice/levelEditorSlice";
import { maybeLayoutNode } from "../../../slice/PaneLayout";
import { targetOptionsOfTarget } from "../../../targetsTool/TargetsToolTargeting";
import { setHoveredItemIfChangedThunk } from "../setHoveredItemIfChangedThunk";
import { TargetsToolButtons } from "../toolButtons/TargetsToolButtons";
import { selectTargetsToolJsonEditorHighlights } from "./selectTargetsToolJsonEditorHighlights";
import {
  type MouseDownParams,
  type MouseLeaveParams,
  type MouseMoveParams,
  type MouseUpParams,
  ToolHandler,
} from "./ToolHandler";

/**
 * chooses the targets of the targets tool's targeters: clicking an item they
 * can target toggles it as a target. Right-clicking a target opens its
 * options, and right-clicking a targeter offers to finish. Only those items
 * are pointable, so there is nothing else to click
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
      const targetsToolTargeting = selectTargetsToolTargeting(getState());
      if (jsonItemId === undefined || targetsToolTargeting === undefined) {
        return;
      }
      const isTargeter = targetsToolTargeting.targeterIds.has(jsonItemId);

      if (mouseEvent.button !== 2) {
        if (!isTargeter) {
          dispatch(
            toggleTargetOfTargeters({ jsonItemId, timestamp: Date.now() }),
          );
        }
        return;
      }

      if (
        isTargeter ||
        targetOptionsOfTarget(targetsToolTargeting, jsonItemId) !== undefined
      ) {
        dispatch(
          openTargetsToolContextMenu({
            openRoomId,
            scrXy: pointingAt.scrXy,
            jsonItemId,
          }),
        );
      }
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

  override selectJsonEditorHighlights(storeState: EditorRootState) {
    return selectTargetsToolJsonEditorHighlights(storeState);
  }
}
