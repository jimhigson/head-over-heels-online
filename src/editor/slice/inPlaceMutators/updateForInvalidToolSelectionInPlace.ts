import {
  exitGameRoomId,
  nowhereRoomId,
} from "../../../model/json/ItemConfigMap";
import type { EditorRoomJson } from "../../editorTypes";
import type {
  ItemToolItems,
  TargetsTool,
  Tool,
} from "../../RoomEditingArea/interactivity/Tool";
import { itemsListSuitableForTargetsTool } from "../../targetsTool/itemsListSuitableForTargetsTool";
import type { LevelEditorState } from "../levelEditorSlice";
import { layoutNodesOfType } from "../PaneLayout";
import { setToolInPlace } from "./setToolInPlace";

const pointerTool: Tool = { type: "pointer" };

/**
 * whether the rooms the item tool's items lead to (eg a door's) are all still
 * in the campaign
 */
const isItemToolValid = (state: LevelEditorState, items: ItemToolItems) =>
  items.every(({ config }) => {
    if (!("toRoom" in config)) {
      return true;
    }
    const { toRoom } = config;
    return (
      toRoom === undefined ||
      toRoom === "+" ||
      toRoom === nowhereRoomId ||
      toRoom === exitGameRoomId ||
      toRoom in state.campaignInProgress.rooms
    );
  });

/**
 * whether the targets tool's room is still open to edit, with its controllers
 * still in it and still all targeting the same
 */
const isTargetsToolValid = (
  state: LevelEditorState,
  { roomId, controllerItemIds: controllerIds }: TargetsTool,
) => {
  const { rooms } = state.campaignInProgress;
  if (
    !(roomId in rooms) ||
    !layoutNodesOfType(state.layout, "openRoom").some(
      (openRoom) => openRoom.roomId === roomId && openRoom.editable,
    )
  ) {
    return false;
  }
  const { items } = rooms[roomId] as EditorRoomJson;
  return (
    controllerIds.every((controllerId) => controllerId in items) &&
    itemsListSuitableForTargetsTool(
      controllerIds.map((controllerId) => items[controllerId]),
    )
  );
};

const isToolValid = (state: LevelEditorState, tool: Tool): boolean => {
  switch (tool.type) {
    case "pointer":
    case "eyeDropper":
      return true;
    case "item":
      return isItemToolValid(state, tool.items);
    case "targets":
      return isTargetsToolValid(state, tool);
    default:
      tool satisfies never;
      return true;
  }
};

/**
 * go back to the pointer tool if the tool no longer applies - eg the targets
 * tool's controllers were deleted. For reducers to call after changes that can
 * leave the tool without what it works on
 */
export const updateForInvalidToolSelectionInPlace = (
  state: LevelEditorState,
) => {
  if (!isToolValid(state, state.tool)) {
    setToolInPlace(state, pointerTool);
  }
};
