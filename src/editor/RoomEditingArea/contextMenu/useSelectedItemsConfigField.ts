import nanoEqual from "nano-equal";
import type { UnknownRecord } from "type-fest";

import {
  type EnumerableConfigField,
  type ListedConfigValue,
  listedConfigValues,
} from "../../../model/json/itemConfigEnumerableValuesTable";
import type { EditorJsonItemUnion } from "../../editorTypes";
import type { NamedValue } from "./ListedConfigValueMenuItems";
import { useSelectedJsonItems } from "./useSelectedJsonItems";

/**
 * a config field whose listed values are names, their object forms, or
 * undefined for leaving it out
 */
export type NamedConfigField = {
  [Field in EnumerableConfigField]: ListedConfigValue<Field> extends (
    NamedValue | undefined
  ) ?
    Field
  : never;
}[EnumerableConfigField];

/**
 * an item's value for a config field its type lists the values of -
 * undefined where it is left out
 */
const configFieldValue = (
  item: EditorJsonItemUnion,
  field: NamedConfigField,
): NamedValue | undefined => {
  const config: UnknownRecord = item.config;
  // valid json holds one of the values its type lists:
  return config[field] as NamedValue | undefined;
};

export type SelectedItemsConfigField<Field extends NamedConfigField> = {
  /**
   * the values listed for every selected item - undefined for leaving the
   * field out, unless that means false
   */
  listedValues: readonly ListedConfigValue<Field>[];
  /**
   * each selected item's value - undefined where it is left out, unless that
   * means false
   */
  values: readonly (NamedValue | undefined)[];
};

/**
 * the selected items' values for a config field, and those they can be given.
 * Undefined unless every selected item's type lists the field's values. A
 * boolean field reads left out as false
 */
export const useSelectedItemsConfigField = <Field extends NamedConfigField>(
  field: Field,
): SelectedItemsConfigField<Field> | undefined => {
  const selectedJsonItems = useSelectedJsonItems();

  const listedPerItem = selectedJsonItems.map(({ type }) =>
    listedConfigValues(type, field),
  );
  if (
    selectedJsonItems.length === 0 ||
    !listedPerItem.every((listedValues) => listedValues !== undefined)
  ) {
    // not every selected item has the field:
    return undefined;
  }

  // listed for every selected item:
  const listedByAll = listedPerItem.reduce((acc, listedValues) =>
    acc.filter((listedValue) =>
      listedValues.some((otherListedValue) =>
        nanoEqual(otherListedValue, listedValue),
      ),
    ),
  );

  // left out means false, so is not offered as well:
  const isLeftOutFalse =
    listedByAll.some((listedValue) => listedValue === undefined) &&
    listedByAll.some((listedValue) => listedValue === false);

  return {
    listedValues:
      isLeftOutFalse ?
        listedByAll.filter((listedValue) => listedValue !== undefined)
      : listedByAll,
    values: selectedJsonItems.map(
      (item) =>
        configFieldValue(item, field) ?? (isLeftOutFalse ? false : undefined),
    ),
  };
};
