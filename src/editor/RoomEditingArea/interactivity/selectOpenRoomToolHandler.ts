import type { EditorRootState } from "../../../store/store";
import { selectTool } from "../../slice/levelEditorSlice";
import type { Tool } from "./Tool";
import { EyeDropperToolHandler } from "./toolHandlers/EyeDropperToolHandler";
import { ItemToolHandler } from "./toolHandlers/ItemToolHandler";
import { PointerToolHandler } from "./toolHandlers/PointerToolHandler";
import { TargetsToolHandler } from "./toolHandlers/TargetsToolHandler";
import type { ToolHandler } from "./toolHandlers/ToolHandler";

const pointerTool: Tool = { type: "pointer" };

const toolHandlers: Record<Tool["type"], ToolHandler> = {
  item: new ItemToolHandler(),
  pointer: new PointerToolHandler(),
  eyeDropper: new EyeDropperToolHandler(),
  targets: new TargetsToolHandler(),
};

/**
 * the tool used in an open room - a non-editable one only ever points
 */
export const selectOpenRoomTool = (
  storeState: EditorRootState,
  editable: boolean,
): Tool => (editable ? selectTool(storeState) : pointerTool);

/**
 * the selected tool's handler - the same object for as long as the tool's type
 * is unchanged
 */
export const selectToolHandler = (storeState: EditorRootState): ToolHandler =>
  toolHandlers[selectTool(storeState).type];

/**
 * the handler of the tool used in an open room
 */
export const selectOpenRoomToolHandler = (
  storeState: EditorRootState,
  editable: boolean,
): ToolHandler => toolHandlers[selectOpenRoomTool(storeState, editable).type];
