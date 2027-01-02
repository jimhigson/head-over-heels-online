import { useEditorAppSelector } from "../../../store/store";
import type { DirectionXyz8 } from "../../../utils/vectors/vectors";
import {
  isDirectionalItem,
  supportedDirectionsForItem,
} from "../../itemDirection";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
} from "../../slice/levelEditorSlice";

export type SelectedItemsDirection = {
  /**
   * the directions valid for every selected item
   */
  supportedDirections: readonly DirectionXyz8[];
  /**
   * undefined if the selected items don't all have the same one
   */
  direction: DirectionXyz8 | undefined;
};

/**
 * the direction of the selected items, and those they can be given (4-way, or
 * 8-way when all are sceneryPlayers). Works for any item with an editable facing
 * - a monster's start direction, a lamp's beam direction, a conveyor's direction
 * or a lift's up or down (see supportedDirectionsForItem) - and is undefined
 * unless every selected item has one, with at least two to choose from.
 */
export const useSelectedItemsDirection = ():
  SelectedItemsDirection | undefined => {
  const selectedJsonItemIds = useEditorAppSelector(
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  );
  const roomJson = useEditorAppSelector(selectCurrentCommittedRoomJson);

  const items = selectedJsonItemIds
    .map((id) => roomJson.items[id])
    .filter((item) => item !== undefined);

  const supportedPerItem: (readonly DirectionXyz8[])[] = [];
  const currents = new Set<DirectionXyz8>();
  for (const item of items) {
    if (!isDirectionalItem(item)) {
      // not every selected item has an editable direction:
      return undefined;
    }
    supportedPerItem.push(supportedDirectionsForItem(item));
    currents.add(item.config.direction);
  }

  if (supportedPerItem.length === 0) {
    return undefined;
  }

  // directions valid for every selected item:
  const intersection = supportedPerItem.reduce((acc, supported) =>
    acc.filter((direction) => supported.includes(direction)),
  );

  if (intersection.length < 2) {
    return undefined;
  }

  const [firstCurrent] = currents;
  return {
    supportedDirections: intersection,
    direction: currents.size === 1 ? firstCurrent : undefined,
  };
};
