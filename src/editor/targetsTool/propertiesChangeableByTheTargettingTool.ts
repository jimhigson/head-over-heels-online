import type { ConfigEnumerableValues } from "../../model/json/ConfigFromEnumerableValues";
import { itemConfigEnumerableValuesTable } from "../../model/json/itemConfigEnumerableValuesTable";
import type { SwitchChangeableItemType } from "../../model/json/SwitchItemModificationUnion";
import {
  switchModifiesTable,
  type UnknownShorthands,
} from "../../model/json/switchModifiesTable";
import { entries, keys } from "../../utils/entries";
import type { EditorCampaign, EditorRoomId } from "../editorTypes";

type RowOf<T extends SwitchChangeableItemType> =
  (typeof switchModifiesTable)[T];
type ShorthandsOf<T extends SwitchChangeableItemType> = RowOf<T>["shorthands"];
type ConfigValuesOf<T extends SwitchChangeableItemType> =
  (typeof itemConfigEnumerableValuesTable)[T];

/**
 * the values a shorthand lists
 */
type ShorthandValues<Shorthand> =
  Shorthand extends { values: infer Values } ? Values : never;

/**
 * the fields of T's state set for each setting that the targets tool lists
 * values for: those its config lists, including those a shorthand also sets
 */
type ListedStateFields<T extends SwitchChangeableItemType> =
  RowOf<T>["fields"][number] & keyof ConfigValuesOf<T>;

/**
 * what the targets tool can change on items of type T, each with the values
 * it can change it to
 */
export type TargetsToolChangeableProperties<
  T extends SwitchChangeableItemType,
> = {
  /**
   * the shorthands of a `controls` entry, any of which can be left out
   */
  shorthands: {
    readonly [Name in keyof ShorthandsOf<T>]: ShorthandValues<
      ShorthandsOf<T>[Name]
    >;
  };
  /**
   * the fields of the state a `controls` entry gives for each setting,
   * which can always be left unchanged
   */
  states: {
    readonly [Field in ListedStateFields<T>]: readonly Exclude<
      ConfigValuesOf<T>[Field][number & keyof ConfigValuesOf<T>[Field]],
      undefined
    >[];
  } & (T extends "teleporter" ? { readonly toRoom: readonly EditorRoomId[] }
  : unknown);
};

/**
 * what the targets tool's switches, buttons and timers can change on items of
 * the type, each with the values they can change it to
 */
export const propertiesChangeableByTheTargettingTool = <
  T extends SwitchChangeableItemType,
>(
  targetType: T,
  campaign: EditorCampaign,
): TargetsToolChangeableProperties<T> => {
  const { fields } = switchModifiesTable[targetType];
  const shorthands: UnknownShorthands =
    switchModifiesTable[targetType].shorthands;
  const configValues: ConfigEnumerableValues =
    itemConfigEnumerableValuesTable[targetType];

  const shorthandValues = Object.fromEntries(
    entries(shorthands).map(([name, { values }]) => [name, values]),
  );
  const states: { [field: string]: readonly unknown[] } = {};
  for (const field of fields) {
    const listedValues = configValues[field];
    if (listedValues !== undefined) {
      states[field] = listedValues.filter(
        (listedValue) => listedValue !== undefined,
      );
    }
  }
  // its destination rooms come from the campaign:
  if (targetType === "teleporter") {
    states.toRoom = keys(campaign.rooms);
  }

  // built from T's own row of the table, and its config's lists:
  return {
    shorthands: shorthandValues,
    states,
  } as TargetsToolChangeableProperties<T>;
};
