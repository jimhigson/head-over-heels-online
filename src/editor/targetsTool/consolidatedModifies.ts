import nanoEqual from "nano-equal";

import { omit } from "../../utils/pick";
import {
  type EditorSwitchTargetModification,
  modificationOptions,
} from "./targetOptionsInModifies";

/**
 * whether the entries could both apply to an item - an entry with no targets
 * applies to every item of its type
 */
const mayShareTargets = (
  { expectType: aType, targets: aTargets }: EditorSwitchTargetModification,
  { expectType: bType, targets: bTargets }: EditorSwitchTargetModification,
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
  if (earlier.targets === undefined) {
    return earlier;
  }
  if (later.targets === undefined) {
    return omit(earlier, "targets");
  }
  return {
    ...earlier,
    targets: [...new Set([...earlier.targets, ...later.targets])],
  };
};

/**
 * entries that do the same to items of the same type merged into one, at the
 * earlier's place. Entries apply in order, so an entry is only merged back
 * past entries that can't apply to any of its targets
 */
export const consolidatedModifies = (
  modifies: readonly EditorSwitchTargetModification[],
): EditorSwitchTargetModification[] => {
  const consolidated: EditorSwitchTargetModification[] = [];
  for (const modification of modifies) {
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
