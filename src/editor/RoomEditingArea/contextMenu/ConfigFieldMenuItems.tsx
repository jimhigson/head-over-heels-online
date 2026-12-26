import nanoEqual from "nano-equal";
import type { UnknownRecord } from "type-fest";

import {
  type EnumerableConfigField,
  type ListedConfigValue,
  listedConfigValues,
} from "../../../model/json/itemConfigEnumerableValuesTable";
import { useEditorAppSelector } from "../../../store/store";
import type { EditorJsonItemUnion } from "../../editorTypes";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedItemsConfigField,
} from "../../slice/levelEditorSlice";
import {
  ListedConfigValueMenuItems,
  type NamedValue,
} from "./ListedConfigValueMenuItems";

/**
 * a config field whose listed values are names, their object forms, or
 * undefined for leaving it out
 */
type NamedConfigField = {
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

export type ConfigFieldMenuItemsProps = {
  /**
   * the config field set, which also names the menu item
   */
  field: NamedConfigField;
};

/**
 * a switch for the selection between the values listed for a config field,
 * hidden unless every selected item's type lists them - offering those listed
 * for all of them. A boolean field reads and writes left out as false; any
 * other field that can be left out offers leaving it out
 */
export const ConfigFieldMenuItems = ({ field }: ConfigFieldMenuItemsProps) => {
  const selectedJsonItemIds = useEditorAppSelector(
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  );
  const roomJson = useEditorAppSelector(selectCurrentCommittedRoomJson);

  const items = selectedJsonItemIds
    .map((id) => roomJson.items[id])
    .filter((item) => item !== undefined);

  const listedPerItem = items.map(({ type }) =>
    listedConfigValues(type, field),
  );
  if (
    items.length === 0 ||
    !listedPerItem.every((listedValues) => listedValues !== undefined)
  ) {
    // not every selected item has the field:
    return null;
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
    listedByAll.includes(undefined) && listedByAll.includes(false);

  return (
    <ListedConfigValueMenuItems
      field={field}
      listedValues={
        isLeftOutFalse ?
          listedByAll.filter((listedValue) => listedValue !== undefined)
        : listedByAll
      }
      values={items.map(
        (item) =>
          configFieldValue(item, field) ?? (isLeftOutFalse ? false : undefined),
      )}
      action={(value) =>
        setSelectedItemsConfigField({ field, value, timestamp: Date.now() })
      }
    />
  );
};
