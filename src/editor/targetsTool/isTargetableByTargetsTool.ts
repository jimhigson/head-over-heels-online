import { isJoystickControllable } from "../../game/itemBehaviours/isJoystickControllable";
import { isSwitchChangeableItemType } from "../../model/json/isSwitchChangeableItemType";
import type {
  EditorRoomJson,
  EditorUnionOfAllItemInPlayTypes,
} from "../editorTypes";
import type { TargetsTool } from "../RoomEditingArea/interactivity/Tool";

/**
 * if the targets tool can make this item targetable, given the
 * controllers it is currently editing
 */
export const isTargetableByTargetsTool = (
  item: EditorUnionOfAllItemInPlayTypes,
  { controllerItemIds }: TargetsTool,
  /**
   * the targets tool's room
   */
  roomJson: EditorRoomJson,
): boolean => {
  const [firstControllerId] = controllerItemIds;
  return (
    item.jsonItemId !== undefined &&
    !controllerItemIds.includes(item.jsonItemId) &&
    (roomJson.items[firstControllerId].type === "joystick" ?
      isJoystickControllable(item)
    : isSwitchChangeableItemType(item.type))
  );
};
