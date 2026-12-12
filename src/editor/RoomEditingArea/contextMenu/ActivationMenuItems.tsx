import { getTypeOrValue } from "../../../model/json/getTypeOrValue";
import { disabledValues } from "../../../model/json/utilityJsonConfigTypes";
import { useEditorAppSelector } from "../../../store/store";
import { kebabToSpaced } from "../../../utils/casing";
import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import { isDisableable, supportedDisabledValues } from "../../itemActivation";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedItemsActivation,
} from "../../slice/levelEditorSlice";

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
    disableableItems.every((item) =>
      supportedDisabledValues(item).includes(disabled),
    ),
  );

  if (options.length < 2) {
    return null;
  }

  const currentDisabledValues = new Set(
    // absent is false:
    disableableItems.map((item) =>
      getTypeOrValue(item.config.disabled ?? false),
    ),
  );
  // undefined (shown as mixed) unless every selected item has the same value:
  const shownDisabled =
    currentDisabledValues.size === 1 ?
      options.find((disabled) => currentDisabledValues.has(disabled))
    : undefined;

  return (
    <CommandContextMenuItem
      command={{
        type: "setting",
        label: "Disabled",
        values: options,
        valueLabels: options.map((disabled) => kebabToSpaced(`${disabled}`)),
        value: shownDisabled,
        action: (disabled) =>
          setSelectedItemsActivation({ disabled, timestamp: Date.now() }),
      }}
    />
  );
};
