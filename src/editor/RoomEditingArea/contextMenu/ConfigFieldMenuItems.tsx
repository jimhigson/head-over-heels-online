import { setSelectedItemsConfigField } from "../../slice/levelEditorSlice";
import { ListedConfigValueMenuItems } from "./ListedConfigValueMenuItems";
import {
  type NamedConfigField,
  useSelectedItemsConfigField,
} from "./useSelectedItemsConfigField";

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
  const maybeSelectedItemsConfigField = useSelectedItemsConfigField(field);

  if (maybeSelectedItemsConfigField === undefined) {
    return null;
  }
  const { listedValues, values } = maybeSelectedItemsConfigField;

  return (
    <ListedConfigValueMenuItems
      field={field}
      listedValues={listedValues}
      values={values}
      action={(value) =>
        setSelectedItemsConfigField({ field, value, timestamp: Date.now() })
      }
    />
  );
};
