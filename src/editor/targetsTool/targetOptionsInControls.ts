import type { DistributedOmit, UnknownRecord } from "type-fest";

import type {
  SwitchChangeableItemType,
  SwitchItemModificationUnion,
} from "../../model/json/SwitchItemModificationUnion";
import type { EditorRoomId, EditorRoomItemId } from "../editorTypes";

export type EditorSwitchTargetModification = SwitchItemModificationUnion<
  EditorRoomId,
  EditorRoomItemId
>;

/**
 * what a `controls` entry does to its targets, without what they are
 */
export type TargetOptions = DistributedOmit<
  EditorSwitchTargetModification,
  "expectType" | "itemIds"
>;

/**
 * an item targeted, or that could be
 */
export type Target = {
  jsonItemId: EditorRoomItemId;
  type: SwitchChangeableItemType;
};

export const modificationOptions = ({
  expectType: _expectType,
  itemIds: _itemIds,
  ...options
}: EditorSwitchTargetModification): TargetOptions => options;

export const modificationAppliesTo = (
  { expectType, itemIds }: EditorSwitchTargetModification,
  { jsonItemId, type }: Target,
): boolean =>
  expectType === type &&
  (itemIds === undefined || itemIds.includes(jsonItemId));

/**
 * the key of the state a `controls` entry gives for a setting of its
 * controller: on, or off
 */
export type SettingSide = "falseState" | "trueState";

/**
 * the states the options give their target for each setting, for types that
 * have them
 */
export const sideStatesOf = (
  options: TargetOptions,
): {
  trueState: undefined | UnknownRecord;
  falseState: undefined | UnknownRecord;
} => ({
  trueState: "trueState" in options ? options.trueState : undefined,
  falseState: "falseState" in options ? options.falseState : undefined,
});

/**
 * options with later ones on top - each setting's state merged field by field
 */
const mergedTargetOptions = <Options extends TargetOptions>(
  earlier: Options,
  later: Options,
): Options => {
  const { trueState: earlierTrueState, falseState: earlierFalseState } =
    sideStatesOf(earlier);
  const { trueState: laterTrueState, falseState: laterFalseState } =
    sideStatesOf(later);
  const merged = { ...earlier, ...later };
  if (earlierTrueState !== undefined && laterTrueState !== undefined) {
    Object.assign(merged, {
      trueState: { ...earlierTrueState, ...laterTrueState },
    });
  }
  if (earlierFalseState !== undefined && laterFalseState !== undefined) {
    Object.assign(merged, {
      falseState: { ...earlierFalseState, ...laterFalseState },
    });
  }
  return merged;
};

/**
 * the options the item is targeted with - from every entry targeting it, later
 * ones on top - or undefined if no entry targets it
 */
export const targetOptionsInControls = (
  controls: readonly EditorSwitchTargetModification[],
  target: Target,
): TargetOptions | undefined => {
  let targetOptions: TargetOptions | undefined;
  for (const modification of controls) {
    if (modificationAppliesTo(modification, target)) {
      const options = modificationOptions(modification);
      targetOptions =
        targetOptions === undefined ? options : (
          mergedTargetOptions(targetOptions, options)
        );
    }
  }
  return targetOptions;
};
