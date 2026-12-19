import nanoEqual from "nano-equal";

import {
  type ControllerJsonItem,
  isControllerJsonItem,
} from "../../model/json/ControllerJsonItem";
import type {
  EditorJsonItem,
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
} from "../editorTypes";

export const isJoystickJsonItem = (
  item: EditorJsonItemUnion,
): item is EditorJsonItem<"joystick"> => item.type === "joystick";

/**
 * whether the items are all controllers of types the targets tool can use
 * together - true for no items, which have nothing incompatible
 */
const isAllCompatibleTypes = (
  items: readonly EditorJsonItemUnion[],
): items is ControllerJsonItem<EditorRoomId, EditorRoomItemId>[] => {
  const [firstItem] = items;
  if (firstItem === undefined) {
    return true;
  }
  const firstIsJoystick = isJoystickJsonItem(firstItem);
  // all joysticks, or all ub [switch, button and timer]:
  for (const item of items) {
    if (
      !isControllerJsonItem(item) ||
      isJoystickJsonItem(item) !== firstIsJoystick
    ) {
      return false;
    }
  }
  return true;
};

/**
 * If the items given are suitable to use as the targeters of the targets tool.
 *
 * To open the targets tool, items must be all controllers, all the same type,
 * and have the same controls config
 */
export const itemsListSuitableForTargetsTool = (
  items: readonly EditorJsonItemUnion[],
): boolean => {
  if (!isAllCompatibleTypes(items)) {
    return false;
  }

  if (items.length === 0) {
    return false;
  }

  const [firstController] = items;

  // all controlling the same:
  const {
    config: { controls },
  } = firstController;
  for (const controller of items) {
    if (!nanoEqual(controller.config.controls, controls)) {
      return false;
    }
  }
  return true;
};
