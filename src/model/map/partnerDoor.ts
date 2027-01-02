import { doorsBack } from "../json/doorsBack";
import type { JsonItem } from "../json/JsonItem";
import type { Campaign } from "../modelTypes";
import { findSubRoomForItem } from "./itemIsInSubRoom";

/**
 * where to find the door that another door leads to
 */
export type PartnerDoor<RoomId extends string> = {
  doorItemId: string;
  roomId: RoomId;
  /**
   * the sub-room the door is in, or `"*"` if its room is undivided
   */
  subRoom: string;
};

/**
 * the door that a door leads to: the one named by its `toItemId`, otherwise the
 * only candidate. Undefined when there is no single partner. Ignores the door's
 * own `toSubRoom`
 */
export const partnerDoor = <RoomId extends string>(
  rooms: Campaign<RoomId>["rooms"],
  /**
   * the room the door is in
   */
  fromRoomId: RoomId,
  door: JsonItem<"door", RoomId, string>,
): PartnerDoor<RoomId> | undefined => {
  const {
    config: { toRoom, toItemId, direction },
  } = door;
  const candidates = doorsBack(rooms, fromRoomId, toRoom, direction);
  const partner =
    toItemId !== undefined ?
      candidates.find((candidate) => candidate.doorId === toItemId)
    : candidates.length === 1 ? candidates[0]
    : undefined;
  return partner === undefined ? undefined : (
      {
        doorItemId: partner.doorId,
        roomId: partner.roomId,
        subRoom: findSubRoomForItem(
          partner.door.position,
          "block",
          rooms[partner.roomId],
        ),
      }
    );
};
