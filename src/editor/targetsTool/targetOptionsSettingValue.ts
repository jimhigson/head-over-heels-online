import type { UnknownRecord } from "type-fest";

import type { TargetsToolTargetJsonItem } from "./isTargetsToolTargetJsonItem";
import { shorthandSettingValue } from "./shorthandSettingValue";
import { shorthandsGivenForField } from "./shorthandsGivenForField";
import {
  type SettingSide,
  sideStatesOf,
  type TargetOptions,
} from "./targetOptionsInControls";

/**
 * the value the options give a field of the target's state for a setting:
 * what a shorthand setting the field gives, where it gives one, or else the
 * setting's own state's - undefined for leaving the field unchanged
 */
export const targetOptionsSettingValue = (
  targetJsonItem: TargetsToolTargetJsonItem,
  /**
   * the options the target is targeted with
   */
  options: TargetOptions,
  side: SettingSide,
  field: string,
): unknown => {
  const optionsRecord: UnknownRecord = options;
  for (const shorthandName of shorthandsGivenForField(
    targetJsonItem.type,
    options,
    field,
  )) {
    const maybeShorthandSettingValue = shorthandSettingValue(
      targetJsonItem,
      shorthandName,
      optionsRecord[shorthandName],
      side === "trueState",
    );
    if (maybeShorthandSettingValue !== undefined) {
      return maybeShorthandSettingValue;
    }
  }
  return sideStatesOf(options)[side]?.[field];
};
