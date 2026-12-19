import { isItemTypeWithConfigField } from "../model/json/itemConfigEnumerableValues";
import type { Disabled } from "../model/json/utilityJsonConfigTypes";
import type {
  EditorJsonDisableableItem,
  EditorJsonItemUnion,
} from "./editorTypes";

export const isDisableable = (
  item: EditorJsonItemUnion,
): item is EditorJsonDisableableItem =>
  isItemTypeWithConfigField(item.type, "disabled");

/**
 * give an item a `disabled` value, mutating its config in place
 */
export const setItemActivationInPlace = (
  item: EditorJsonDisableableItem,
  /**
   * new disabled value to set, or false to delete the property
   */
  disabled: Disabled,
): void => {
  // false is the default, so omit the property rather than storing it:
  if (disabled === false) {
    delete item.config.disabled;
  } else {
    item.config.disabled = disabled;
  }
};
