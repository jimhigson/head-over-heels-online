import nanoEqual from "nano-equal";

import { omit } from "../../utils/pick";
import {
  type EditorSwitchTargetModification,
  modificationOptions,
} from "./targetOptionsInControls";

/**
 * whether the entries could both apply to an item - an entry with no targets
 * applies to every item of its type
 */
const mayShareTargets = (
  { expectType: aType, itemIds: aTargets }: EditorSwitchTargetModification,
  { expectType: bType, itemIds: bTargets }: EditorSwitchTargetModification,
): boolean =>
  aType === bType &&
  (aTargets === undefined ||
    bTargets === undefined ||
    aTargets.some((id) => bTargets.includes(id)));

/**
 * the entry merged into an earlier one, which does the same to items of the
 * same type: it targets both entries' items
 */
const mergedInto = (
  earlier: EditorSwitchTargetModification,
  later: EditorSwitchTargetModification,
): EditorSwitchTargetModification => {
  if (earlier.itemIds === undefined) {
    return earlier;
  }
  if (later.itemIds === undefined) {
    return omit(earlier, "itemIds");
  }
  return {
    ...earlier,
    itemIds: [...new Set([...earlier.itemIds, ...later.itemIds])],
  };
};

/**
 * entries that do the same to items of the same type merged into one, at the
 * earlier's place. Entries apply in order, so an entry is only merged back
 * past entries that can't apply to any of its targets
 */
export const consolidatedControls = (
  controls: readonly EditorSwitchTargetModification[],
): EditorSwitchTargetModification[] => {
  const consolidated: EditorSwitchTargetModification[] = [];
  for (const modification of controls) {
    const options = modificationOptions(modification);
    const mergeIndex = consolidated.findIndex(
      (earlier, index) =>
        earlier.expectType === modification.expectType &&
        nanoEqual(modificationOptions(earlier), options) &&
        !consolidated
          .slice(index + 1)
          .some((between) => mayShareTargets(between, modification)),
    );
    if (mergeIndex === -1) {
      consolidated.push(modification);
    } else {
      consolidated[mergeIndex] = mergedInto(
        consolidated[mergeIndex],
        modification,
      );
    }
  }
  return consolidated;
};
