import { useEditorAppSelector } from "../../../store/store";
import type { DirectionXyz8 } from "../../../utils/vectors/vectors";
import {
  isDirectionalItem,
  supportedDirectionsForItem,
} from "../../itemDirection";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  setSelectedItemsDirection,
} from "../../slice/levelEditorSlice";
import { ConfigFieldSwitchMenuItem } from "./ConfigFieldSwitchMenuItem";

/**
 * Direction switch for the selection, between the directions valid for every
 * selected item (4-way, or 8-way when all are sceneryPlayers), shown as
 * arrows. Works for any item with an editable facing - a monster's start
 * direction, a lamp's beam direction, a conveyor's direction or a lift's up or
 * down (see supportedDirectionsForItem) - and is hidden unless every selected
 * item has one.
 */
export const DirectionMenuItems = () => {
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
      return null;
    }
    supportedPerItem.push(supportedDirectionsForItem(item));
    currents.add(item.config.direction);
  }

  if (supportedPerItem.length === 0) {
    return null;
  }

  // directions valid for every selected item:
  const intersection = supportedPerItem.reduce((acc, supported) =>
    acc.filter((direction) => supported.includes(direction)),
  );

  if (intersection.length < 2) {
    return null;
  }

  const [firstCurrent] = currents;
  return (
    <ConfigFieldSwitchMenuItem
      field="direction"
      listedValues={intersection}
      // a mixed selection shows no direction:
      value={currents.size === 1 ? firstCurrent : undefined}
      action={(direction) =>
        setSelectedItemsDirection({ direction, timestamp: Date.now() })
      }
    />
  );
};
