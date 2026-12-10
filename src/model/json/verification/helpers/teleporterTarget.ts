import { entries } from "../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  iterateRoomJsonItemIds,
  iterateRoomJsonItemsWithIds,
} from "../../../RoomJsonItemIterators";
import { type ExitGameRoomId, exitGameRoomId } from "../../ItemConfigMap";
import type { JsonItem } from "../../JsonItem";
import {
  resolveTeleporterLanding,
  type TeleporterLanding,
} from "../../resolveTeleporterLanding";

export type TeleporterConfig<RoomId extends string> = JsonItem<
  "teleporter",
  RoomId,
  string
>["config"];

export type TeleporterRef<RoomId extends string> = {
  roomId: RoomId;
  teleporterId: string;
  teleporter: JsonItem<"teleporter", RoomId, string>;
};

/** every fixed `teleporter` (not portableTeleporter) in the campaign */
export function* allTeleporters<RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
): Generator<TeleporterRef<RoomId>> {
  for (const [roomId, room] of entries(campaign.rooms)) {
    for (const [teleporterId, teleporter] of iterateRoomJsonItemsWithIds(
      room.items,
      "teleporter",
    )) {
      yield {
        roomId,
        teleporterId,
        teleporter,
      };
    }
  }
}

/** the room a teleporter sends the player to (its own room when `toRoom` is unset) */
export const teleporterTargetRoom = <RoomId extends string>(
  fromRoom: RoomId,
  config: TeleporterConfig<RoomId>,
): ExitGameRoomId | RoomId => config.toRoom ?? fromRoom;

/** the `toItemId` of a teleporter, if it has one */
export const teleporterToItemId = <RoomId extends string>(
  config: TeleporterConfig<RoomId>,
): string | undefined => ("toItemId" in config ? config.toItemId : undefined);

/** ids of all teleporters (fixed and portable) in a room */
export const teleportersInRoom = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
  roomId: ExitGameRoomId | RoomId,
): string[] => {
  if (roomId === exitGameRoomId || !(roomId in campaign.rooms)) {
    return [];
  }
  return iterateRoomJsonItemIds(
    campaign.rooms[roomId].items,
    "teleporter",
    "portableTeleporter",
  ).toArray();
};

/**
 * where a teleporter lands in its destination room, or undefined when it
 * leaves the game or its destination isn't a room in the campaign
 */
export const teleporterLanding = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
  fromRoom: RoomId,
  teleporterId: string,
  config: TeleporterConfig<RoomId>,
):
  | {
      targetRoom: RoomId;
      landing: TeleporterLanding<string>;
    }
  | undefined => {
  const targetRoom = teleporterTargetRoom(fromRoom, config);
  if (targetRoom === exitGameRoomId || !(targetRoom in campaign.rooms)) {
    return undefined;
  }
  const { items } = campaign.rooms[targetRoom];
  return {
    targetRoom,
    landing: resolveTeleporterLanding(
      config,
      teleportersInRoom(campaign, targetRoom),
      (itemId): itemId is string => itemId in items,
      targetRoom === fromRoom ? teleporterId : undefined,
    ),
  };
};
