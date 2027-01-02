import type { SwitchChangeableItemType } from "../../model/json/SwitchItemModificationUnion";
import {
  switchModifiesTable,
  type UnknownShorthands,
} from "../../model/json/switchModifiesTable";
import { entries } from "../../utils/entries";
import type { ShorthandName } from "./shorthandSettingValue";
import { shorthandsGivenForField } from "./shorthandsGivenForField";
import type { TargetOptions } from "./targetOptionsInControls";
import { targetOptionsWithStateFields } from "./targetOptionsWithStateFields";

const targetOptionsWithoutShorthands = (
  options: TargetOptions,
  shorthandNames: readonly ShorthandName[],
): TargetOptions =>
  // taking shorthands out leaves options for the same type:
  Object.fromEntries(
    entries<string, unknown>(options).filter(
      ([name]) =>
        !shorthandNames.some((shorthandName) => shorthandName === name),
    ),
  ) as TargetOptions;

/**
 * the options with a shorthand given the value - or left out, where the value
 * is undefined. Given a value, the shorthand replaces whatever else the
 * options give the field it sets: other shorthands, and each setting's state
 */
export const targetOptionsWithShorthand = (
  targetType: SwitchChangeableItemType,
  /**
   * for items of the type
   */
  options: TargetOptions,
  /**
   * one of the type's shorthands
   */
  shorthandName: ShorthandName,
  /**
   * one the shorthand lists
   */
  value: unknown,
): TargetOptions => {
  if (value === undefined) {
    return targetOptionsWithoutShorthands(options, [shorthandName]);
  }
  const shorthands: UnknownShorthands =
    switchModifiesTable[targetType].shorthands;
  const { field } = shorthands[shorthandName];
  const optionsWithoutField = targetOptionsWithStateFields(
    targetOptionsWithStateFields(
      targetOptionsWithoutShorthands(
        options,
        shorthandsGivenForField(targetType, options, field),
      ),
      "trueState",
      { [field]: undefined },
    ),
    "falseState",
    { [field]: undefined },
  );
  // the shorthand and its value are listed for the options' own type:
  return { ...optionsWithoutField, [shorthandName]: value } as TargetOptions;
};
