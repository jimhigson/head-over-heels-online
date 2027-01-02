import nanoEqual from "nano-equal";

import { itemConfigEnumerableValues } from "../../../model/json/itemConfigEnumerableValues";
import { disabledValues } from "../../../model/json/utilityJsonConfigTypes";
import { useEditorAppSelector } from "../../../store/store";
import { isDisableable } from "../../itemActivation";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedItemsActivation,
} from "../../slice/levelEditorSlice";
import { ListedConfigValueMenuItems } from "./ListedConfigValueMenuItems";

/**
 * Enable/disable switch for the selection, between the `disabled` values
 * supported by every selected item (eg "until player near" only when all
 * selected items are cybermen). Hidden when any selected item has no
 * enable/disable concept.
 */
export const ActivationMenuItems = () => {
  const selectedJsonItemIds = useEditorAppSelector(
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  );
  const roomJson = useEditorAppSelector(selectCurrentCommittedRoomJson);

  const items = selectedJsonItemIds
    .map((id) => roomJson.items[id])
    .filter((item) => item !== undefined);

  const disableableItems = items.filter(isDisableable);

  // only show when every selected item has an enable/disable concept:
  if (items.length === 0 || disableableItems.length !== items.length) {
    return null;
  }

  // supported by every selected item:
  const options = disabledValues.filter((disabled) =>
    disableableItems.every(({ type }) =>
      itemConfigEnumerableValues[type].disabled.some((supported) =>
        nanoEqual(supported, disabled),
      ),
    ),
  );

  return (
    <ListedConfigValueMenuItems
      label="Disabled"
      listedValues={options}
      // absent is false:
      values={disableableItems.map((item) => item.config.disabled ?? false)}
      action={(disabled) =>
        setSelectedItemsActivation({ disabled, timestamp: Date.now() })
      }
    />
  );
};
