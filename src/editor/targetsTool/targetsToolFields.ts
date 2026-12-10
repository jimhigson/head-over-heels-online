import type { SwitchChangeableItemType } from "../../model/json/SwitchItemModificationUnion";
import {
  switchModifiesTable,
  type UnknownShorthands,
} from "../../model/json/switchModifiesTable";
import { entries } from "../../utils/entries";
import type { EditorCampaign } from "../editorTypes";
import { propertiesChangeableByTheTargettingTool } from "./propertiesChangeableByTheTargettingTool";
import type { ShorthandName } from "./shorthandSettingValue";

/**
 * a field of a target's state that the targets tool can change, by shorthand
 * or for each setting
 */
export type TargetsToolField = {
  field: string;
  /**
   * the shorthands that set the field, each with the values it lists
   */
  shorthands: readonly (readonly [ShorthandName, readonly unknown[]])[];
  /**
   * the values each setting's state can give the field, where the tool lists
   * any
   */
  settingValues: readonly unknown[] | undefined;
};

/**
 * the fields of items of the type that the targets tool can change, in the
 * order it lists them
 */
export const targetsToolFields = (
  targetType: SwitchChangeableItemType,
  campaign: EditorCampaign,
): TargetsToolField[] => {
  const changeable = propertiesChangeableByTheTargettingTool(
    targetType,
    campaign,
  );
  const shorthandValues: Readonly<Record<string, readonly unknown[]>> =
    changeable.shorthands;
  const settingValues: Readonly<
    Record<string, readonly unknown[] | undefined>
  > = changeable.states;
  const { fields }: { fields: readonly string[] } =
    switchModifiesTable[targetType];
  const shorthands: UnknownShorthands =
    switchModifiesTable[targetType].shorthands;

  return fields
    .map((field) => ({
      field,
      shorthands: entries(shorthandValues)
        .filter(([shorthandName]) => shorthands[shorthandName].field === field)
        // the type's shorthands are among all shorthands:
        .map(
          ([shorthandName, values]) =>
            [shorthandName as ShorthandName, values] as const,
        ),
      settingValues: settingValues[field],
    }))
    .filter(
      ({ shorthands: fieldShorthands, settingValues: fieldSettingValues }) =>
        fieldShorthands.length > 0 || fieldSettingValues !== undefined,
    );
};
