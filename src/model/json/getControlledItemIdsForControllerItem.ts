import type { RoomJson } from "../RoomJson";
import { iterateRoomJsonItemIds } from "../RoomJsonItemIterators";
import type { ControllerJsonItem } from "./ControllerJsonItem";
import type { JsonItemType } from "./JsonItem";

function* implicitTargets<RoomId extends string, RoomItemId extends string>(
  roomJson: RoomJson<RoomId, RoomItemId> | undefined,
  type: JsonItemType,
): Generator<RoomItemId> {
  if (roomJson === undefined) {
    return;
  }
  yield* iterateRoomJsonItemIds(roomJson.items, type);
}

/**
 * the ids of the items a controller currently acts on:
 *
 *    * switch / button / timer (`controls[].itemIds`)
 *    * joystick (`controls`)
 *
 * If a room is given, also gets the implicit 'all of suitable type' relation
 * from the room's items, otherwise is only explictly linked items
 */
export function* getControlledItemIdsForControllerItem<
  RoomId extends string,
  RoomItemId extends string,
>(
  controllerJsonItem: ControllerJsonItem<RoomId, RoomItemId>,
  /**
   * the controller's room, to resolve implicit targets; omit for only the
   * explicitly listed ones
   */
  roomJson?: RoomJson<RoomId, RoomItemId>,
): Generator<RoomItemId> {
  if (controllerJsonItem.type === "joystick") {
    yield* (
      controllerJsonItem.config.controls ?? implicitTargets(roomJson, "charles")
    );
  } else {
    for (const mod of controllerJsonItem.config.controls) {
      yield* mod.itemIds ?? implicitTargets(roomJson, mod.expectType);
    }
  }
}
