import { createSelector } from "@reduxjs/toolkit";
import type { VNode } from "preact";

import { itemBehaviourKey } from "../../../../model/itemInPlay/ItemInPlay";
import type { EditorRootState, EditorThunk } from "../../../../store/store";
import type { Xy, Xyz } from "../../../../utils/vectors/vectors";
import type {
  EditorRoomItemId,
  EditorRoomState,
  EditorUnionOfAllItemInPlayTypes,
} from "../../../editorTypes";
import {
  type GridResolution,
  selectCursorRoomSelectionJsonItemIdsIncludingEditorGhostOwners,
} from "../../../slice/levelEditorSlice";
import type { OpenRoomId } from "../../../slice/OpenRoom";
import type { MaybePointingAtSomething } from "../../cursor/PointingAt";
import type { EditorViewport } from "../../viewport/EditorViewport";
import type { Tool } from "../Tool";

/**
 * how the json editor marks an item, in the gutter beside its json
 */
type JsonEditorHighlightType = "controller" | "selected" | "targeted";

/**
 * an item the json editor marks
 */
export type JsonEditorHighlight = {
  jsonItemId: EditorRoomItemId;
  type: JsonEditorHighlightType;
};

/**
 * the cursor room's selected items, marked as selected
 */
const selectSelectionJsonEditorHighlights = createSelector(
  [selectCursorRoomSelectionJsonItemIdsIncludingEditorGhostOwners],
  (selectedJsonItemIds): readonly JsonEditorHighlight[] =>
    selectedJsonItemIds.map((jsonItemId) => ({ jsonItemId, type: "selected" })),
);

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
  toolInlineControls(): null | VNode {
    return null;
  }
  /**
   * the items the json editor marks while this is the tool - the same array
   * for as long as they are unchanged. The selection, unless the tool
   * overrides this
   */
  readonly selectJsonEditorHighlights: (
    storeState: EditorRootState,
  ) => readonly JsonEditorHighlight[] = selectSelectionJsonEditorHighlights;
  /**
   * whether the pointer can point at this item while this is the tool - it
   * goes through items it can't. Solid items and floors, unless the tool
   * overrides this
   */
  isPointableItem(
    item: EditorUnionOfAllItemInPlayTypes,
    _tool: Tool,
    _room: EditorRoomState,
  ): boolean {
    // 'none' are not solid in-game, but the user still needs to be able to point at them to put items
    // into the room, so treat like they are for the sake of pointing
    return !item[itemBehaviourKey].isNonSolid(item) || item.type === "floor";
  }
  /**
   * the grid the pointer's world position snaps to while this is the tool -
   */
  pointerGridResolution(
    _tool: Tool,
    gridResolution: GridResolution,
  ): GridResolution {
    // current editor's grid resolution, unless the tool overrides it
    return gridResolution;
  }
  /**
   * some items physical presence extends beyond their rendered box (eg walls) -
   * whether the pointer can point at this one there while this is the tool.
   */
  allowsPointingToItemOutsideRendered(
    _item: EditorUnionOfAllItemInPlayTypes,
  ): boolean {
    // Never, unless the tool overrides this
    return false;
  }

  /**
   * whether the pointer is on this item only while exactly on its
   * {@link fixedPointerFace}, drawn there or not. It is then pointed at
   * in preference to others, whose depth can show in front of that face
   */
  pointsAtFixedFaceOnly(
    _item: EditorUnionOfAllItemInPlayTypes,
    _tool: Tool,
  ): boolean {
    // Never, unless the tool overrides this
    return false;
  }

  /**
   * whether this item counts as drawn, for items that are only pointed at by
   * their {@link fixedPointerFace}
   */
  isFixedFaceInView(
    _item: EditorUnionOfAllItemInPlayTypes,
    _cameraAngle: Xy,
  ): boolean {
    return true;
  }

  /**
   * some tools can only point to some faces of an item. Return undefined
   * to say 'all faces'
   */
  fixedPointerFace(
    _item: EditorUnionOfAllItemInPlayTypes,
    _tool: Tool,
  ): undefined | Xyz {
    // any face, unless the tool overrides this
    return undefined;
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
