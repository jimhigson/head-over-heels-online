import nanoEqual from "nano-equal";

import { isModifierJsonItem } from "../../model/json/ControllerJsonItem";
import { roomJsonItemsEntriesIterable } from "../../model/RoomJsonItemIterators";
import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";
import {
  type Target,
  type TargetOptions,
  targetOptionsInControls,
} from "./targetOptionsInControls";

/**
 * the room's switches, buttons and timers, grouped to target an item
 * together: those targeting it with the same options in a group, before each
 * of the rest in a group of its own
 */
export const targetingControllerGroups = (
  /**
   * the target's room
   */
  roomJson: EditorRoomJson,
  target: Target,
): EditorRoomItemId[][] => {
  const targetingGroups: {
    options: TargetOptions;
    controllerItemIds: EditorRoomItemId[];
  }[] = [];
  const otherGroups: EditorRoomItemId[][] = [];

  for (const [controllerId, controller] of roomJsonItemsEntriesIterable(
    roomJson.items,
  )) {
    // nothing targets itself:
    if (controllerId === target.jsonItemId || !isModifierJsonItem(controller)) {
      continue;
    }
    const options = targetOptionsInControls(controller.config.controls, target);
    if (options === undefined) {
      otherGroups.push([controllerId]);
      continue;
    }
    const maybeGroup = targetingGroups.find((targetingGroup) =>
      nanoEqual(targetingGroup.options, options),
    );
    if (maybeGroup === undefined) {
      targetingGroups.push({ options, controllerItemIds: [controllerId] });
    } else {
      maybeGroup.controllerItemIds.push(controllerId);
    }
  }

  return [
    ...targetingGroups.map(({ controllerItemIds }) => controllerItemIds),
    ...otherGroups,
  ];
};
