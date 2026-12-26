import { useEditorAppSelector } from "../../../store/store";
import {
  selectCurrentCommittedRoomJson,
  selectCursorRoomId,
  selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
} from "../../slice/levelEditorSlice";
import { isTargetsToolTargetJsonItem } from "../../targetsTool/isTargetsToolTargetJsonItem";
import { targetingControllerGroups } from "../../targetsTool/targetingControllerGroups";
import { TargetOptionsMenuItems } from "./TargetOptionsMenuItems";

/**
 * for a single selected item that switches, buttons and timers can target:
 * whether each of the room's does, and the options it is targeted with -
 * those targeting it with the same options together
 */
export const TargetedByMenuItems = () => {
  const selectedJsonItemIds = useEditorAppSelector(
    selectCursorRoomSelectionJsonItemIdsWithoutEditorGhostSelections,
  );
  const roomId = useEditorAppSelector(selectCursorRoomId);
  const roomJson = useEditorAppSelector(selectCurrentCommittedRoomJson);

  if (selectedJsonItemIds.length !== 1) {
    return null;
  }
  const [jsonItemId] = selectedJsonItemIds;
  // (a menu for an item can outlive it, eg through an undo)
  if (!(jsonItemId in roomJson.items)) {
    return null;
  }
  const targetJsonItem = roomJson.items[jsonItemId];
  if (!isTargetsToolTargetJsonItem(targetJsonItem)) {
    return null;
  }

  return targetingControllerGroups(roomJson, {
    jsonItemId,
    type: targetJsonItem.type,
  }).map((controllerItemIds) => (
    <TargetOptionsMenuItems
      key={controllerItemIds.join(" ")}
      controllers={{ roomId, controllerItemIds }}
      jsonItemId={jsonItemId}
    />
  ));
};
