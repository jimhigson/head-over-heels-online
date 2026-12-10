import { iterateRoomJsonItemIds } from "../../model/RoomJsonItemIterators";
import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";
import { consolidatedControls } from "./consolidatedControls";
import {
  type EditorSwitchTargetModification,
  modificationAppliesTo,
  type Target,
  type TargetOptions,
} from "./targetOptionsInControls";

/**
 * a `controls` entry giving just the target the options
 */
const modificationForTarget = (
  { jsonItemId, type }: Target,
  /**
   * for items of the target's type
   */
  options: TargetOptions,
): EditorSwitchTargetModification =>
  // typescript can't relate the options' type to the target's:
  ({
    expectType: type,
    itemIds: [jsonItemId],
    ...options,
  }) as EditorSwitchTargetModification;

/**
 * a controller's `controls`, with the item targeted with these options - or
 * not targeted, if they are undefined. The item is taken out of every entry
 * targeting it, so the other items those target keep their options, given an
 * entry of its own, and then the entries are consolidated
 */
export const controlsWithTargetOptions = (
  controls: readonly EditorSwitchTargetModification[],
  target: Target,
  options: TargetOptions | undefined,
  /**
   * the controllers' room
   */
  roomJson: EditorRoomJson,
  /**
   * the controllers, which an entry for every item of a type never comes to
   * list, since nothing targets itself
   */
  controllerIds: readonly EditorRoomItemId[],
): EditorSwitchTargetModification[] => {
  const withoutTarget = controls.flatMap((modification) => {
    if (!modificationAppliesTo(modification, target)) {
      return [modification];
    }
    // an entry for every item of the type comes to list all but this one:
    const itemIds = (
      modification.itemIds ??
      iterateRoomJsonItemIds(roomJson.items, target.type)
        .filter((id) => !controllerIds.includes(id))
        .toArray()
    ).filter((id) => id !== target.jsonItemId);
    return itemIds.length === 0 ? [] : [{ ...modification, itemIds }];
  });

  return consolidatedControls(
    options === undefined ? withoutTarget : (
      [...withoutTarget, modificationForTarget(target, options)]
    ),
  );
};
