import type { JsonItem } from "../json/JsonItem";
import type { Campaign } from "../modelTypes";
import { partnerDoor } from "./partnerDoor";

/**
 * the sub-room of its `toRoom` a door leads into: its `toSubRoom` if it has
 * one, otherwise as implied by its partner door - or the whole room (`"*"`)
 * where neither says
 */
export const doorTargetSubRoomId = <RoomId extends string>(
  rooms: Campaign<RoomId>["rooms"],
  /** the room the door is in */
  roomId: RoomId,
  door: JsonItem<"door", RoomId, string>,
): string => {
  return (
    door.config.meta?.toSubRoom ??
    partnerDoor(rooms, roomId, door)?.subRoom ??
    "*"
  );
};
