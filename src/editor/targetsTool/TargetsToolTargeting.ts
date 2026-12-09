import type {
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../editorTypes";
import type { Targeters, TargetersType } from "./targetersOf";
import {
  isTargetsToolTargetJsonItem,
  type TargetsToolTargetJsonItem,
} from "./targetOptionSettings";
import {
  type TargetOptions,
  targetOptionsInModifies,
} from "./targetOptionsInModifies";

/**
 * what the targets tool shows in its room: its targeters, and what they target
 */
export type TargetsToolTargeting = {
  roomId: EditorRoomId;
  roomJson: EditorRoomJson;
  targeters: Targeters;
  targetersType: TargetersType;
  targeterIds: ReadonlySet<EditorRoomItemId>;
  /**
   * including those targeted for being of a type, without being listed
   */
  targetedIds: ReadonlySet<EditorRoomItemId>;
};

/**
 * the item, and the options switches, buttons or timers target it with - or
 * undefined if they don't target it, or the targeters are joysticks, which
 * have no options for their targets
 */
export const targetOptionsOfTarget = (
  { roomJson, targeters }: TargetsToolTargeting,
  jsonItemId: EditorRoomItemId,
):
  | { targetJsonItem: TargetsToolTargetJsonItem; options: TargetOptions }
  | undefined => {
  // (a menu for an item can outlive it, eg through an undo)
  if (targeters.type !== "controllers" || !(jsonItemId in roomJson.items)) {
    return undefined;
  }
  const targetJsonItem = roomJson.items[jsonItemId];
  if (!isTargetsToolTargetJsonItem(targetJsonItem)) {
    return undefined;
  }
  const options = targetOptionsInModifies(targeters.modifies, {
    jsonItemId,
    type: targetJsonItem.type,
  });
  return options === undefined ? undefined : { targetJsonItem, options };
};
