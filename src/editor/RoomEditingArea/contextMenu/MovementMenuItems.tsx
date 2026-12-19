import nanoEqual from "nano-equal";

import type { WithPlaceholderNumbers } from "../../../model/json/ConfigFromEnumerableValues";
import { itemConfigEnumerableValues } from "../../../model/json/itemConfigEnumerableValues";
import type { JsonMovement } from "../../../model/json/utilityJsonConfigTypes";
import { useEditorAppSelector } from "../../../store/store";
import { isItemWithMovement } from "../../isItemWithMovement";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedItemsMovement,
} from "../../slice/levelEditorSlice";
import { ListedConfigValueMenuItems } from "./ListedConfigValueMenuItems";

/**
 * Movement switch for the selection, between the movements valid for every
 * selected item (the intersection). Hidden unless every selected item has a
 * choice of movement.
 */
export const MovementMenuItems = () => {
  const selectedJsonItemIds = useEditorAppSelector(
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  );
  const roomJson = useEditorAppSelector(selectCurrentCommittedRoomJson);

  const items = selectedJsonItemIds
    .map((id) => roomJson.items[id])
    .filter((item) => item !== undefined);

  const itemsWithMovement = items.filter(isItemWithMovement);

  // only show when every selected item has a movement:
  if (items.length === 0 || itemsWithMovement.length !== items.length) {
    return null;
  }

  // movements valid for every selected item:
  const movementsIntersection = itemsWithMovement
    .map(
      ({ type }): readonly WithPlaceholderNumbers<JsonMovement>[] =>
        itemConfigEnumerableValues[type].movement,
    )
    .reduce((acc, supported) =>
      acc.filter((movement) =>
        supported.some((supportedMovement) =>
          nanoEqual(supportedMovement, movement),
        ),
      ),
    );

  return (
    <ListedConfigValueMenuItems
      label="Movement"
      listedValues={movementsIntersection}
      values={itemsWithMovement.map(({ config }) => config.movement)}
      action={(movement) =>
        setSelectedItemsMovement({ movement, timestamp: Date.now() })
      }
    />
  );
};
