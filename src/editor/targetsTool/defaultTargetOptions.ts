import nanoEqual from "nano-equal";
import type { UnknownRecord } from "type-fest";

import {
  type ConfigEnumerableValues,
  numberPlaceholder,
} from "../../model/json/ConfigFromEnumerableValues";
import { itemConfigEnumerableValuesTable } from "../../model/json/itemConfigEnumerableValuesTable";
import { otherListedValue } from "../../model/json/otherListedValue";
import type { SwitchChangeableItemType } from "../../model/json/SwitchItemModificationUnion";
import {
  switchModifiesTable,
  type UnknownShorthand,
  type UnknownShorthands,
} from "../../model/json/switchModifiesTable";
import { entries, keys } from "../../utils/entries";
import { objectEmpty } from "../../utils/objectEmpty";
import type { EditorCampaign } from "../editorTypes";
import type { TargetsToolTargetJsonItem } from "./isTargetsToolTargetJsonItem";
import { propertiesChangeableByTheTargettingTool } from "./propertiesChangeableByTheTargettingTool";
import type { TargetOptions } from "./targetOptionsInControls";

/**
 * the shorthand a newly targeted item of the type is given: its row's default,
 * else its `disabled`, else its only shorthand
 */
const defaultShorthandName = (targetType: SwitchChangeableItemType): string => {
  const { defaultShorthand, shorthands } = switchModifiesTable[targetType];
  if (defaultShorthand !== undefined) {
    return defaultShorthand;
  }
  const [onlyShorthandName] = keys<string>(shorthands);
  return "disabled" in shorthands ? "disabled" : onlyShorthandName;
};

/**
 * the shorthand's value that leaves a newly targeted item as its config has it
 * while its controllers rest - or, where its config has none the shorthand
 * lists, the shorthand's first value
 */
const defaultShorthandValue = (
  targetJsonItem: TargetsToolTargetJsonItem,
  { values, field }: UnknownShorthand,
  /**
   * whether the targeting controllers sit on until something changes them
   */
  restsOn: boolean,
): unknown => {
  const configValues: ConfigEnumerableValues =
    itemConfigEnumerableValuesTable[targetJsonItem.type];
  const [firstValue] = values;
  if (!(field in configValues)) {
    return firstValue;
  }
  const config: UnknownRecord = targetJsonItem.config;
  // a config leaving the field out, or giving a value the shorthand doesn't
  // list (eg a turtle's locomotion that isn't a sense), gives the first value:
  const configValue =
    values.find((listedValue) => nanoEqual(listedValue, config[field])) ??
    firstValue;
  // the shorthand's value is for the on setting, its other value for off:
  return restsOn ? configValue : otherListedValue(values, configValue);
};

/**
 * the state for both settings that keeps the numbers the target's config has
 */
const numbersAsConfigured = (
  targetJsonItem: TargetsToolTargetJsonItem,
  campaign: EditorCampaign,
): TargetOptions => {
  const states: Readonly<Record<string, readonly unknown[]>> =
    propertiesChangeableByTheTargettingTool(
      targetJsonItem.type,
      campaign,
    ).states;
  const config: UnknownRecord = targetJsonItem.config;
  const numberState = Object.fromEntries(
    entries(states)
      .filter(
        ([field, values]) =>
          values.includes(numberPlaceholder) && config[field] !== undefined,
      )
      .map(([field]) => [field, config[field]]),
  );
  return objectEmpty(numberState) ?
      {}
      // the fields are of the target's state:
    : ({
        trueState: numberState,
        falseState: { ...numberState },
      } as TargetOptions);
};

/**
 * the options a newly targeted item gets: its default shorthand, leaving it as
 * its config has it while its controllers rest, and for both settings the
 * numbers its config has
 */
export const defaultTargetOptions = (
  targetJsonItem: TargetsToolTargetJsonItem,
  /**
   * whether the targeting controllers sit on until something changes them
   */
  restsOn: boolean,
  campaign: EditorCampaign,
): TargetOptions => {
  const shorthands: UnknownShorthands =
    switchModifiesTable[targetJsonItem.type].shorthands;
  const shorthandName = defaultShorthandName(targetJsonItem.type);
  // the shorthand and its value are of the target's type:
  return {
    ...numbersAsConfigured(targetJsonItem, campaign),
    [shorthandName]: defaultShorthandValue(
      targetJsonItem,
      shorthands[shorthandName],
      restsOn,
    ),
  } as TargetOptions;
};
