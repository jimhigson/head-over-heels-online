import type { Tool } from "../../RoomEditingArea/interactivity/Tool";
import type { LevelEditorState } from "../levelEditorSlice";
import { layoutNodesOfType } from "../PaneLayout";
import { clearContextMenuInPlace } from "../reducers/contextMenuReducers";
import { setSelectionOnCursorRoomInPlace } from "./setSelectionOnCursorRoomInPlace";

export const setToolInPlace = (state: LevelEditorState, tool: Tool) => {
  const { tool: oldTool } = state;

  const switchingToItemOrTargetsTool =
    tool.type === "item" || tool.type === "targets";

  const switchingFromTargetsTool = oldTool.type === "targets";

  // the menu is for the selection, or for the targets tool's targets:
  if (switchingToItemOrTargetsTool || switchingFromTargetsTool) {
    clearContextMenuInPlace(state);
  }
  // unselect for an item tool, or the targets tool (which doesn't select):
  if (switchingToItemOrTargetsTool) {
    setSelectionOnCursorRoomInPlace(state, []);
    for (const openRoom of layoutNodesOfType(state.layout, "openRoom")) {
      openRoom.hoveredItem = undefined;
    }
  }
  // kept as it is left, so its rotation etc. comes back with it:
  if (oldTool.type === "item") {
    state.lastItemToolItems = oldTool.items;
  }

  state.tool = tool;
};
