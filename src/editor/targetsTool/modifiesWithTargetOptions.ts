import { iterateRoomJsonItemIds } from "../../model/RoomJsonItemIterators";
import type { EditorRoomItemId, EditorRoomJson } from "../editorTypes";
import { consolidatedModifies } from "./consolidatedModifies";
import {
  type EditorSwitchTargetModification,
  modificationAppliesTo,
  type Target,
  type TargetOptions,
} from "./targetOptionsInModifies";

/**
 * a `modifies` entry giving just the target the options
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
    targets: [jsonItemId],
    ...options,
  }) as EditorSwitchTargetModification;

/**
 * a controller's `modifies`, with the item targeted with these options - or
 * not targeted, if they are undefined. The item is taken out of every entry
 * targeting it, so the other items those target keep their options, given an
 * entry of its own, and then the entries are consolidated
 */
export const modifiesWithTargetOptions = (
  modifies: readonly EditorSwitchTargetModification[],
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
  targeterIds: readonly EditorRoomItemId[],
): EditorSwitchTargetModification[] => {
  const withoutTarget = modifies.flatMap((modification) => {
    if (!modificationAppliesTo(modification, target)) {
      return [modification];
    }
    // an entry for every item of the type comes to list all but this one:
    const targets = (
      modification.targets ??
      iterateRoomJsonItemIds(roomJson.items, target.type)
        .filter((id) => !targeterIds.includes(id))
        .toArray()
    ).filter((id) => id !== target.jsonItemId);
    return targets.length === 0 ? [] : [{ ...modification, targets }];
  });

  return consolidatedModifies(
    options === undefined ? withoutTarget : (
      [...withoutTarget, modificationForTarget(target, options)]
    ),
  );
};
