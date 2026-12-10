import { produce } from "immer";

import { firstUntakenRoomId } from "../../../firstUntakenRoomId";
import { createNewRoom } from "../../../inPlaceMutators/createNewRoom";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { completeTimesXy } from "../../../times";
import { exitGameRoomId, nowhereRoomId } from "../../ItemConfigMap";
import type { TeleporterLandingConfig } from "../../resolveTeleporterLanding";
import type {
  CampaignVerificationIssue,
  CampaignVerifier,
} from "../CampaignVerification";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import { allTeleporters, teleportersInRoom } from "../helpers/teleporterTarget";

type TeleporterRoomMissing<RoomId extends string> = {
  roomId: RoomId;
  teleporterId: string;
  toRoom: RoomId;
};

/** rooms created by the fix are this size, unless the teleporter needs more */
const newRoomMinimumSize = { x: 8, y: 8 };

/**
 * a teleporter whose `toRoom` isn't `$$final` and isn't a room in the
 * campaign. Fixed by creating that room, holding a teleporter back
 */
export class TeleporterRoomMissingVerifier<
  RoomId extends string,
> implements CampaignVerifier<TeleporterRoomMissing<RoomId>, RoomId> {
  readonly verifierName = "Teleporter to missing room";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<TeleporterRoomMissing<RoomId>, RoomId>
  > {
    for (const { roomId, teleporterId, teleporter } of allTeleporters(
      campaign,
    )) {
      const {
        config: { toRoom },
      } = teleporter;
      // no toRoom is a same-room teleporter:
      if (
        toRoom === undefined ||
        toRoom === exitGameRoomId ||
        toRoom in campaign.rooms
      ) {
        continue;
      }
      yield {
        severity: "error",
        roomId,
        itemIds: [teleporterId],
        msg: `Teleporter ‘${itemIdMd(teleporterId)}’ in ‘${valueMd(roomId)}’ leads to ‘${valueMd(toRoom)}’, which isn't a room in this campaign`,
        fixable: true,
        fixText:
          toRoom === nowhereRoomId ?
            "Create a new room to teleport to"
          : `Create new room "${toRoom}" to teleport to`,
        issueData: { roomId, teleporterId, toRoom },
        verifier: this,
      };
    }
  }
  fix(
    campaign: OptionallyNamedCampaign<RoomId>,
    { roomId, teleporterId, toRoom }: TeleporterRoomMissing<RoomId>,
  ): OptionallyNamedCampaign<RoomId> {
    // a teleporter to nowhere gets a room of its own:
    const newRoomId =
      toRoom === nowhereRoomId ? firstUntakenRoomId(campaign.rooms) : toRoom;
    if (newRoomId in campaign.rooms) {
      // made by an earlier fix in the same batch, for another teleporter
      return campaign;
    }
    const fromRoom = campaign.rooms[roomId];
    const teleporter = fromRoom.items[teleporterId];
    if (teleporter.type !== "teleporter") {
      throw new Error(
        `cannot auto-fix: ‘${teleporterId}’ in ‘${roomId}’ is not a teleporter`,
      );
    }
    const { position } = teleporter;
    const timesCompleted = completeTimesXy(teleporter.config.times);
    const newRoom = createNewRoom<RoomId, string>(
      {
        x: Math.max(newRoomMinimumSize.x, position.x + timesCompleted.x),
        y: Math.max(newRoomMinimumSize.y, position.y + timesCompleted.y),
      },
      fromRoom.color,
      fromRoom.planet,
      [{ x: 0, y: 0 }],
    );
    // the way back lands on this teleporter, named if it isn't the only one:
    const backToTeleporter =
      teleportersInRoom(campaign, roomId).length === 1 ?
        {}
      : { toItemId: teleporterId };

    return produce(campaign, (draft: OptionallyNamedCampaign<RoomId>) => {
      draft.rooms[newRoomId] = {
        ...newRoom,
        items: {
          ...newRoom.items,
          teleporter: {
            type: "teleporter",
            position,
            config: {
              ...(teleporter.config.times === undefined ?
                {}
              : { times: teleporter.config.times }),
              toRoom: roomId,
              ...backToTeleporter,
            },
          },
        },
      };
      const draftTeleporter = draft.rooms[roomId].items[teleporterId];
      if (draftTeleporter.type === "teleporter") {
        draftTeleporter.config.toRoom = newRoomId;
        // viewed with both landing fields optional, so either can be deleted:
        const landingConfig: TeleporterLandingConfig = draftTeleporter.config;
        delete landingConfig.toItemId;
      }
    });
  }
}
