import type { UnknownRecord } from "type-fest";

import {
  switchModifiesTable,
  type UnknownShorthands,
} from "../../model/json/switchModifiesTable";
import { entries } from "../../utils/entries";
import type { TargetsToolTargetJsonItem } from "./isTargetsToolTargetJsonItem";
import { shorthandSettingValue } from "./shorthandSettingValue";
import { shorthandsGivenForField } from "./shorthandsGivenForField";
import type { SettingSide, TargetOptions } from "./targetOptionsInControls";
import { targetOptionsSettingValue } from "./targetOptionsSettingValue";
import { targetOptionsWithShorthand } from "./targetOptionsWithShorthand";
import { targetOptionsWithStateFields } from "./targetOptionsWithStateFields";

const otherSideOf = (side: SettingSide): SettingSide =>
  side === "trueState" ? "falseState" : "trueState";

/**
 * the options with a field given a value for a setting
 */
const targetOptionsWithSettingValue = (
  targetJsonItem: TargetsToolTargetJsonItem,
  options: TargetOptions,
  side: SettingSide,
  field: string,
  value: unknown,
): TargetOptions => {
  const shorthandNames = shorthandsGivenForField(
    targetJsonItem.type,
    options,
    field,
  );
  if (shorthandNames.length === 0) {
    return targetOptionsWithStateFields(options, side, { [field]: value });
  }

  const otherSide = otherSideOf(side);
  // the other setting keeps what the options give it:
  const otherSideValue = targetOptionsSettingValue(
    targetJsonItem,
    options,
    otherSide,
    field,
  );
  const isOn = side === "trueState";
  const shorthands: UnknownShorthands =
    switchModifiesTable[targetJsonItem.type].shorthands;
  for (const shorthandName of shorthandNames) {
    const maybeShorthandValue = shorthands[shorthandName].values.find(
      (shorthandValue) => {
        const settingValue = shorthandSettingValue(
          targetJsonItem,
          shorthandName,
          shorthandValue,
          isOn,
        );
        return (
          settingValue !== undefined &&
          settingValue === value &&
          shorthandSettingValue(
            targetJsonItem,
            shorthandName,
            shorthandValue,
            !isOn,
          ) === otherSideValue
        );
      },
    );
    if (maybeShorthandValue !== undefined) {
      return targetOptionsWithShorthand(
        targetJsonItem.type,
        options,
        shorthandName,
        maybeShorthandValue,
      );
    }
  }

  // no shorthand can give both settings' values, so their states give them:
  let optionsWithoutShorthands = options;
  for (const shorthandName of shorthandNames) {
    optionsWithoutShorthands = targetOptionsWithShorthand(
      targetJsonItem.type,
      optionsWithoutShorthands,
      shorthandName,
      undefined,
    );
  }
  return targetOptionsWithStateFields(
    targetOptionsWithStateFields(optionsWithoutShorthands, side, {
      [field]: value,
    }),
    otherSide,
    { [field]: otherSideValue },
  );
};

/**
 * the options with fields of a setting's state given values - a field given
 * as undefined is left unchanged by that setting. A shorthand giving a field
 * takes the value that gives the same for both settings, or where it has
 * none, is taken out, and both settings' states give what the options gave
 */
export const targetOptionsWithSideState = (
  targetJsonItem: TargetsToolTargetJsonItem,
  /**
   * the options the target is targeted with
   */
  options: TargetOptions,
  side: SettingSide,
  sideStateFields: UnknownRecord,
): TargetOptions => {
  let editedOptions = options;
  for (const [field, value] of entries<string, unknown>(sideStateFields)) {
    editedOptions = targetOptionsWithSettingValue(
      targetJsonItem,
      editedOptions,
      side,
      field,
      value,
    );
  }
  return editedOptions;
};
