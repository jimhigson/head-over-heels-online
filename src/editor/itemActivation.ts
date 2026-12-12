import { disabledValuesByItemType } from "../model/json/disabledValuesByItemType";
import type { JsonItemType, JsonItemUnion } from "../model/json/JsonItem";
import { monsterDisabledValueNames } from "../model/json/MonsterJsonConfig";
import type { Disabled } from "../model/json/utilityJsonConfigTypes";
import type {
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
} from "./editorTypes";

type DisableableItemType = "monster" | keyof typeof disabledValuesByItemType;

/**
 * an item the editor can enable and disable, through its config's `disabled`
 */
export type DisableableItem = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  DisableableItemType
>;

const isDisableableItemType = (
  itemType: JsonItemType,
): itemType is DisableableItemType =>
  itemType === "monster" || itemType in disabledValuesByItemType;

export const isDisableable = (
  item: EditorJsonItemUnion,
): item is DisableableItem => isDisableableItemType(item.type);

/**
 * the `disabled` values the item is able to be given
 */
export const supportedDisabledValues = (
  item: DisableableItem,
): readonly Disabled[] =>
  item.type === "monster" ?
    monsterDisabledValueNames[item.config.which]
  : disabledValuesByItemType[item.type];

/**
 * give an item a `disabled` value, mutating its config in place.
 * No-op for item types with no enable/disable concept.
 */
export const setItemActivationInPlace = (
  item: EditorJsonItemUnion,
  /**
   * one of the values supportedDisabledValues gives for this item
   */
  disabled: Disabled,
): void => {
  if (!isDisableable(item)) {
    return;
  }
  // false is the default, so omit the property rather than storing it:
  if (disabled === false) {
    delete item.config.disabled;
  } else {
    // the menu only offers values supported by the item:
    (item.config as { disabled?: Disabled }).disabled = disabled;
  }
};
