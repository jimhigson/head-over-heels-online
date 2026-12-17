import type { Disappear } from "../model/Disappear";
import {
  isItemTypeWithConfigField,
  itemConfigEnumerableValuesTable,
} from "../model/json/itemConfigEnumerableValuesTable";
import type {
  EditorJsonDisappearableItem,
  EditorJsonItemUnion,
} from "./editorTypes";

export const isDisappearable = (
  item: EditorJsonItemUnion,
): item is EditorJsonDisappearableItem =>
  isItemTypeWithConfigField(item.type, "disappearing");

/**
 * what the item is able to be made to disappear on
 */
export const supportedDisappearOnValues = (
  item: EditorJsonDisappearableItem,
): readonly Disappear["on"][] =>
  itemConfigEnumerableValuesTable[item.type].disappearing
    .filter((disappearing) => disappearing !== undefined)
    .map(({ on }) => on);

/**
 * give an item a `disappearing`, or remove it, mutating its config in place
 */
export const setItemDisappearingInPlace = (
  item: EditorJsonDisappearableItem,
  /**
   * one of the values supportedDisappearOnValues gives for this item, or
   * undefined to not disappear
   */
  disappearing: Pick<Disappear, "on"> | undefined,
): void => {
  if (disappearing === undefined) {
    delete item.config.disappearing;
  } else {
    item.config.disappearing = disappearing;
  }
};
