import { isModifierJsonItem } from "../../model/json/ControllerJsonItem";
import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";
import {
  isTargetsToolTargetJsonItem,
  type TargetsToolTargetJsonItem,
} from "./isTargetsToolTargetJsonItem";
import {
  type TargetOptions,
  targetOptionsInControls,
} from "./targetOptionsInControls";

/**
 * the item, and the options the switches, buttons or timers target it with -
 * or undefined if they don't target it, or the controllers are joysticks,
 * which have no options for their targets
 */
export const targetOptionsOfTarget = (
  /**
   * the controllers' room
   */
  roomJson: EditorRoomJson,
  /**
   * controllers that all target the item with the same options, if at all
   */
  [firstControllerId]: readonly EditorRoomItemId[],
  jsonItemId: EditorRoomItemId,
):
  | { targetJsonItem: TargetsToolTargetJsonItem; options: TargetOptions }
  | undefined => {
  const firstController = roomJson.items[firstControllerId];
  // (a menu for an item can outlive it, eg through an undo)
  if (!isModifierJsonItem(firstController) || !(jsonItemId in roomJson.items)) {
    return undefined;
  }
  const targetJsonItem = roomJson.items[jsonItemId];
  if (!isTargetsToolTargetJsonItem(targetJsonItem)) {
    return undefined;
  }
  // the controllers all target it the same, so the first speaks for all:
  const options = targetOptionsInControls(firstController.config.controls, {
    jsonItemId,
    type: targetJsonItem.type,
  });
  return options === undefined ? undefined : { targetJsonItem, options };
};
