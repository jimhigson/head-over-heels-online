import type { Disappear } from "../model/Disappear";
import { disappearOnValuesByItemType } from "../model/json/disappearOnValuesByItemType";
import type { JsonItemUnion } from "../model/json/JsonItem";
import type {
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
} from "./editorTypes";

/**
 * an item the editor can make disappear, through its config's `disappearing`
 */
export type DisappearableItem = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  keyof typeof disappearOnValuesByItemType
>;

export const isDisappearable = (
  item: EditorJsonItemUnion,
): item is DisappearableItem => item.type in disappearOnValuesByItemType;

/**
 * what the item is able to be made to disappear on
 */
export const supportedDisappearOnValues = (
  item: DisappearableItem,
): readonly Disappear["on"][] => disappearOnValuesByItemType[item.type];

/**
 * give an item a `disappearing`, or remove it, mutating its config in place.
 * No-op for item types that can't disappear.
 */
export const setItemDisappearingInPlace = (
  item: EditorJsonItemUnion,
  /**
   * one of the values supportedDisappearOnValues gives for this item, or
   * undefined to not disappear
   */
  disappearing: Pick<Disappear, "on"> | undefined,
): void => {
  if (!isDisappearable(item)) {
    return;
  }
  if (disappearing === undefined) {
    delete item.config.disappearing;
  } else {
    // the menu only offers values supported by the item:
    (item.config as { disappearing?: Pick<Disappear, "on"> }).disappearing =
      disappearing;
  }
};
