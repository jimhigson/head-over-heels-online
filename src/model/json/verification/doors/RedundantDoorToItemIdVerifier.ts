import { produce } from "immer";

import type { DirectionXy4 } from "../../../../utils/vectors/vectors";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { exitGameRoomId } from "../../ItemConfigMap";
import type {
  CampaignVerificationIssue,
  CampaignVerifier,
} from "../CampaignVerification";
import { allDoors, candidatePartners } from "../helpers/doorPartner";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";

type RedundantDoorToItemId<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
  toRoom: RoomId;
};

/** true when the `toItemId` names the one and only door the link would resolve to anyway */
const toItemIdIsRedundant = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
  roomId: RoomId,
  toRoom: RoomId,
  direction: DirectionXy4,
  toItemId: string,
): boolean => {
  const candidates = candidatePartners(campaign, roomId, toRoom, direction);
  if (candidates.length !== 1) {
    return false;
  }
  const [only] = candidates;
  return only.doorId === toItemId;
};

/** A7: a `toItemId` that the link would resolve to unambiguously without it */
export class RedundantDoorToItemIdVerifier<
  RoomId extends string,
> implements CampaignVerifier<RedundantDoorToItemId<RoomId>, RoomId> {
  readonly verifierName = "Redundant door toItemId";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<RedundantDoorToItemId<RoomId>, RoomId>
  > {
    for (const { roomId, doorId, door } of allDoors(campaign)) {
      const {
        config: { toRoom, toItemId, direction },
      } = door;
      if (
        toItemId === undefined ||
        toRoom === exitGameRoomId ||
        !(toRoom in campaign.rooms)
      ) {
        continue;
      }
      if (!toItemIdIsRedundant(campaign, roomId, toRoom, direction, toItemId)) {
        continue;
      }
      yield {
        severity: "warning",
        roomId,
        itemIds: [doorId],
        msg: `Door ‘${itemIdMd(doorId)}’ in ‘${valueMd(roomId)}’ sets toItemId ‘${itemIdMd(toItemId)}’, but ‘${valueMd(toRoom)}’ has only one matching door back so it's unnecessary`,
        fixable: true,
        fixText: `Remove the redundant toItemId from door ‘${doorId}’ in ‘${roomId}’`,
        issueData: { roomId, doorId, toRoom },
        verifier: this,
      };
    }
  }
  fix(
    campaign: OptionallyNamedCampaign<RoomId>,
    { roomId, doorId, toRoom }: RedundantDoorToItemId<RoomId>,
  ): OptionallyNamedCampaign<RoomId> {
    const door = campaign.rooms[roomId].items[doorId];
    if (
      door.type !== "door" ||
      door.config.toItemId === undefined ||
      !toItemIdIsRedundant(
        campaign,
        roomId,
        toRoom,
        door.config.direction,
        door.config.toItemId,
      )
    ) {
      throw new Error(
        `cannot auto-fix toItemId on door ‘${doorId}’ in ‘${roomId}’: it isn't redundant`,
      );
    }
    return produce(campaign, (draft: OptionallyNamedCampaign<RoomId>) => {
      const draftDoor = draft.rooms[roomId].items[doorId];
      if (draftDoor.type === "door") {
        delete draftDoor.config.toItemId;
      }
    });
  }
}
