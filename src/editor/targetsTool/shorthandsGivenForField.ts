import type { UnknownRecord } from "type-fest";

import type { SwitchChangeableItemType } from "../../model/json/SwitchItemModificationUnion";
import {
  switchModifiesTable,
  type UnknownShorthands,
} from "../../model/json/switchModifiesTable";
import { entries } from "../../utils/entries";
import type { ShorthandName } from "./shorthandSettingValue";
import type { TargetOptions } from "./targetOptionsInControls";

/**
 * the shorthands the options give that set the field
 */
export const shorthandsGivenForField = (
  targetType: SwitchChangeableItemType,
  /**
   * for items of the type
   */
  options: TargetOptions,
  field: string,
): ShorthandName[] => {
  const shorthands: UnknownShorthands =
    switchModifiesTable[targetType].shorthands;
  const optionsRecord: UnknownRecord = options;
  return (
    entries(shorthands)
      .filter(
        ([shorthandName, { field: shorthandField }]) =>
          shorthandField === field &&
          optionsRecord[shorthandName] !== undefined,
      )
      // the type's shorthands are among all shorthands:
      .map(([shorthandName]) => shorthandName as ShorthandName)
  );
};
