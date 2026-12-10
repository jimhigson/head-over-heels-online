import type { Campaign } from "../modelTypes";
import type { ExitGameRoomId } from "./ItemConfigMap";

/**
 * whether `roomId` names one of `rooms` - never true of the exit, or of a
 * room that is missing
 */
export const isRoomIdOf = <RoomId extends string>(
  rooms: Campaign<RoomId>["rooms"],
  roomId: ExitGameRoomId | RoomId,
): roomId is RoomId => roomId in rooms;
