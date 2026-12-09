import nanoEqual from "nano-equal";

import type { JsonItemUnion } from "../../model/json/JsonItem";
import type {
  EditorJsonItem,
  EditorJsonItemUnion,
  EditorRoomId,
  EditorRoomItemId,
} from "../editorTypes";
import type { EditorSwitchTargetModification } from "./targetOptionsInModifies";

/**
 * a switch, button or timer that modifies items in its room
 */
export type ControllerJsonItem = JsonItemUnion<
  EditorRoomId,
  EditorRoomItemId,
  "button" | "switch" | "timer"
> & {
  config: { modifies: EditorSwitchTargetModification[] };
};

/**
 * items whose targets the targets tool chooses together: all of one kind, all
 * targeting the same
 */
export type Targeters =
  | {
      type: "controllers";
      targeters: ControllerJsonItem[];
      /**
       * what they all modify
       */
      modifies: EditorSwitchTargetModification[];
    }
  | {
      type: "joysticks";
      targeters: EditorJsonItem<"joystick">[];
      /**
       * what they all control - undefined for every charles in their room
       */
      controls: EditorRoomItemId[] | undefined;
    };

export type TargetersType = Targeters["type"];

const isControllerJsonItem = (
  item: EditorJsonItemUnion,
): item is ControllerJsonItem =>
  (item.type === "switch" || item.type === "button" || item.type === "timer") &&
  "modifies" in item.config;

const isJoystickJsonItem = (
  item: EditorJsonItemUnion,
): item is EditorJsonItem<"joystick"> => item.type === "joystick";

/**
 * the items as targeters the targets tool can choose targets for together -
 * or undefined if it can't: they must all be joysticks, or all be switches,
 * buttons and timers modifying items in their room, and all target the same
 */
export const targetersOf = (
  items: readonly EditorJsonItemUnion[],
): Targeters | undefined => {
  const [firstItem] = items;
  if (firstItem === undefined) {
    return undefined;
  }
  if (isJoystickJsonItem(firstItem)) {
    const {
      config: { controls },
    } = firstItem;
    const joysticks = items.filter(isJoystickJsonItem);
    return (
        joysticks.length === items.length &&
          joysticks.every((joystick) =>
            nanoEqual(joystick.config.controls, controls),
          )
      ) ?
        { type: "joysticks", targeters: joysticks, controls }
      : undefined;
  }
  if (isControllerJsonItem(firstItem)) {
    const {
      config: { modifies },
    } = firstItem;
    const controllers = items.filter(isControllerJsonItem);
    return (
        controllers.length === items.length &&
          controllers.every((controller) =>
            nanoEqual(controller.config.modifies, modifies),
          )
      ) ?
        { type: "controllers", targeters: controllers, modifies }
      : undefined;
  }
  return undefined;
};
