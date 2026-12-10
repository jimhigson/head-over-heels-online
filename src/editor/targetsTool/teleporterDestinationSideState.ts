import type { TeleporterDestination } from "../editorDialogs/chooseTeleporterDestination";
import { teleporterDefaultLandingItemId } from "../editorDialogs/teleporterDefaultLandingItemId";
import type {
  EditorCampaign,
  EditorRoomId,
  EditorRoomItemId,
  EditorRoomJson,
} from "../editorTypes";

/**
 * the fields of a setting's state that send a teleporter to a destination
 */
export const teleporterDestinationSideState = (
  { toRoom, toItemId }: TeleporterDestination,
  campaign: EditorCampaign,
  /**
   * the room the teleporter is in
   */
  fromRoomId: EditorRoomId,
  teleporterId: EditorRoomItemId,
): TeleporterDestination => ({
  toRoom,
  toItemId:
    toItemId ??
    // the default is named too, since a field that is left out stays as it was,
    // so the teleporter would look for its old landing item in the new room:
    teleporterDefaultLandingItemId(
      toRoom,
      campaign.rooms[toRoom] as EditorRoomJson,
      fromRoomId,
      [teleporterId],
    ),
});
