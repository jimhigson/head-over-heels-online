import type { JsonItem, JsonItemUnion } from "./JsonItem";
import type { SwitchItemModificationUnion } from "./SwitchItemModificationUnion";

/**
 * a timer, or a switch or button in its room (not one for the user's settings):
 * the controllers that change items' config
 */
export type ModifierJsonItem<
  RoomId extends string,
  RoomItemId extends string,
> = JsonItemUnion<RoomId, RoomItemId, "button" | "switch" | "timer"> & {
  config: {
    controls: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
  };
};

/**
 * joystick or a modifier
 */
export type ControllerJsonItem<
  RoomId extends string,
  RoomItemId extends string,
> =
  | JsonItem<"joystick", RoomId, RoomItemId>
  | ModifierJsonItem<RoomId, RoomItemId>;

export const isModifierJsonItem = <
  RoomId extends string,
  RoomItemId extends string,
>(
  jsonItem: JsonItemUnion<RoomId, RoomItemId>,
): jsonItem is ModifierJsonItem<RoomId, RoomItemId> =>
  jsonItem.type === "timer" ||
  ((jsonItem.type === "switch" || jsonItem.type === "button") &&
    jsonItem.config.type !== "in-store");

export const isControllerJsonItem = <
  RoomId extends string,
  RoomItemId extends string,
>(
  jsonItem: JsonItemUnion<RoomId, RoomItemId>,
): jsonItem is ControllerJsonItem<RoomId, RoomItemId> =>
  jsonItem.type === "joystick" || isModifierJsonItem(jsonItem);
