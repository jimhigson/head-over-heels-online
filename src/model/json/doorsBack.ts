import {
  type DirectionXy4,
  oppositeDirection,
} from "../../utils/vectors/vectors";
import type { Campaign } from "../modelTypes";
import { iterateRoomJsonItemsWithIds } from "../RoomJsonItemIterators";
import { isRoomIdOf } from "./isRoomIdOf";
import type { ExitGameRoomId } from "./ItemConfigMap";
import type { JsonItem } from "./JsonItem";

/** a door, together with the room and id it lives under */
export type DoorRef<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
  door: JsonItem<"door", RoomId, string>;
};

/**
 * the doors in `toRoom` that lead back to `fromRoom`
 */
export const doorsBack = <RoomId extends string>(
  rooms: Campaign<RoomId>["rooms"],
  fromRoom: RoomId,
  toRoom: ExitGameRoomId | RoomId,
  /**
   * the direction a door leaves `fromRoom` in, to find only the doors back that
   * it could lead to: those facing the opposite way. Omit for doors back facing
   * any way
   */
  sourceDirection?: DirectionXy4,
): DoorRef<RoomId>[] => {
  if (!isRoomIdOf(rooms, toRoom)) {
    return [];
  }
  return iterateRoomJsonItemsWithIds(rooms[toRoom].items, "door")
    .filter(
      ([, door]) =>
        door.config.toRoom === fromRoom &&
        (sourceDirection === undefined ||
          door.config.direction === oppositeDirection(sourceDirection)),
    )
    .map(([doorId, door]): DoorRef<RoomId> => ({
      roomId: toRoom,
      doorId,
      door,
    }))
    .toArray();
};

/**
 * whether a door from `fromRoom` to `toRoom` leaving in `sourceDirection` needs
 * an explicit `toItemId` to pick its partner: true only when more than one door
 * comes back, so the link would otherwise be ambiguous. When exactly one (or
 * none) comes back a `toItemId` is redundant.
 */
export const doorLinkNeedsToItemId = <RoomId extends string>(
  rooms: Campaign<RoomId>["rooms"],
  fromRoom: RoomId,
  toRoom: RoomId,
  sourceDirection: DirectionXy4,
): boolean => doorsBack(rooms, fromRoom, toRoom, sourceDirection).length > 1;
