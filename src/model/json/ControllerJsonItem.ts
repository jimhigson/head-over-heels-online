import type { JsonItem, JsonItemUnion } from "./JsonItem";
import type { SwitchItemModificationUnion } from "./SwitchConfig";

/**
 * an item that acts on other items: a joystick, a timer, or a switch or button
 * in its room (not one for the user's settings)
 */
export type ControllerJsonItem<
  RoomId extends string,
  RoomItemId extends string,
> =
  | JsonItem<"joystick", RoomId, RoomItemId>
  | (JsonItemUnion<RoomId, RoomItemId, "button" | "switch" | "timer"> & {
      config: {
        controls: Array<SwitchItemModificationUnion<RoomId, RoomItemId>>;
      };
    });

export const isControllerJsonItem = <
  RoomId extends string,
  RoomItemId extends string,
>(
  jsonItem: JsonItemUnion<RoomId, RoomItemId>,
): jsonItem is ControllerJsonItem<RoomId, RoomItemId> =>
  jsonItem.type === "joystick" ||
  jsonItem.type === "timer" ||
  ((jsonItem.type === "switch" || jsonItem.type === "button") &&
    jsonItem.config.type !== "in-store");
