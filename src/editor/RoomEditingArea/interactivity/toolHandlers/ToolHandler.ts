import type { ComponentChildren } from "preact";

import type { EditorRootState, EditorThunk } from "../../../../store/store";
import type { EditorRoomState } from "../../../editorTypes";
import type { JsonEditorHighlight } from "../../../JsonRoomEditor/JsonEditorHighlight";
import type { OpenRoomId } from "../../../slice/OpenRoom";
import type { MaybePointingAtSomething } from "../../cursor/PointingAt";
import type { EditorViewport } from "../../viewport/EditorViewport";
import { selectSelectionJsonEditorHighlights } from "./selectSelectionJsonEditorHighlights";

/**
 * what a tool does with the pointer in an open room - each handler can return a
 * thunk to read from the store, dispatch or otherwise make changes to the store
 * this allows us to test tool handlers which dispatch without mocking the store
 * to catch what was dispatched
 */
export abstract class ToolHandler {
  abstract handleMouseMove(params: MouseMoveParams): EditorThunk;
  abstract handleMouseUp(params: MouseUpParams): EditorThunk;
  abstract handleMouseDown(params: MouseDownParams): EditorThunk;
  abstract handleMouseLeave(params: MouseLeaveParams): EditorThunk;
  /**
   * whether a drag starting at this mousedown would be used by this tool -
   * drags that no tool claims pan the editor view instead
   */
  abstract claimsDrag(
    params: MouseDownParams,
    storeState: EditorRootState,
  ): boolean;
  /**
   * extra controls for this tool shown in the room editing pane - none unless
   * the tool overrides this
   */
  toolInlineControls(): ComponentChildren {
    return undefined;
  }
  /**
   * the items the json editor marks while this is the tool - the same array
   * for as long as they are unchanged. The selection, unless the tool
   * overrides this
   */
  selectJsonEditorHighlights(
    storeState: EditorRootState,
  ): readonly JsonEditorHighlight[] {
    return selectSelectionJsonEditorHighlights(storeState);
  }
}

// Base type containing common fields
type BaseMouseParams = {
  /**
   * the open room the pointer is in
   */
  openRoomId: OpenRoomId;
  roomState: EditorRoomState;
  mouseEvent: MouseEvent;
};

// Base type for events that involve pointing at something
type BasePointingParams = BaseMouseParams & {
  pointingAt: MaybePointingAtSomething;
  viewport: EditorViewport;
};

export type MouseMoveParams = BasePointingParams & {
  pointingAtChanged: boolean;
};

export type MouseUpParams = BasePointingParams & {
  isClick: boolean;
};

export type MouseDownParams = BasePointingParams;

export type MouseLeaveParams = BaseMouseParams;
