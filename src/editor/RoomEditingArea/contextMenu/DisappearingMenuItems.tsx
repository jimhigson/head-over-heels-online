import { useEditorAppSelector } from "../../../store/store";
import { CommandContextMenuItem } from "../../commands/CommandContextMenuItem";
import {
  isDisappearable,
  supportedDisappearOnValues,
} from "../../itemDisappearing";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedItemsDisappearing,
} from "../../slice/levelEditorSlice";

/**
 * Add or remove disappearing for the selection, eg "disappear on stand". Shown
 * only when every selected item can disappear on the same thing. Offers "add"
 * when not all already disappear on it and "remove" when any disappear -
 * matching the other toggle menus, which list the state(s) the selection isn't
 * uniformly already in.
 */
export const DisappearingMenuItems = () => {
  const selectedJsonItemIds = useEditorAppSelector(
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  );
  const roomJson = useEditorAppSelector(selectCurrentCommittedRoomJson);

  const items = selectedJsonItemIds
    .map((id) => roomJson.items[id])
    .filter((item) => item !== undefined);

  const disappearableItems = items.filter(isDisappearable);

  // only show when every selected item can disappear:
  if (items.length === 0 || disappearableItems.length !== items.length) {
    return null;
  }

  const [firstDisappearableItem] = disappearableItems;
  // what every selected item can disappear on:
  const disappearOnOptions = supportedDisappearOnValues(
    firstDisappearableItem,
  ).filter((on) =>
    disappearableItems.every((item) =>
      supportedDisappearOnValues(item).includes(on),
    ),
  );

  if (disappearOnOptions.length === 0) {
    return null;
  }

  const noneDisappear = !disappearableItems.some(
    (item) => item.config.disappearing !== undefined,
  );

  return (
    <>
      {disappearOnOptions.map(
        (on) =>
          !disappearableItems.every(
            (item) => item.config.disappearing?.on === on,
          ) && (
            <CommandContextMenuItem
              key={on}
              command={{
                type: "action",
                label: `Disappear on ${on}`,
                action: () =>
                  setSelectedItemsDisappearing({
                    disappearing: { on },
                    timestamp: Date.now(),
                  }),
              }}
            />
          ),
      )}
      {!noneDisappear && (
        <CommandContextMenuItem
          command={{
            type: "action",
            label: "Don't disappear",
            action: () =>
              setSelectedItemsDisappearing({
                disappearing: undefined,
                timestamp: Date.now(),
              }),
          }}
        />
      )}
    </>
  );
};
