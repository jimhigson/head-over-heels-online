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

type RedundantToDoor<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
  toRoom: RoomId;
};

/** true when the `toDoor` names the one and only door the link would resolve to anyway */
const toDoorIsRedundant = <RoomId extends string>(
  campaign: OptionallyNamedCampaign<RoomId>,
  roomId: RoomId,
  toRoom: RoomId,
  direction: DirectionXy4,
  toDoor: string,
): boolean => {
  const candidates = candidatePartners(campaign, roomId, toRoom, direction);
  if (candidates.length !== 1) {
    return false;
  }
  const [only] = candidates;
  return only.doorId === toDoor;
};

/** A7: a `toDoor` that the link would resolve to unambiguously without it */
export class RedundantToDoorVerifier<
  RoomId extends string,
> implements CampaignVerifier<RedundantToDoor<RoomId>, RoomId> {
  readonly verifierName = "Redundant door toDoor";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<RedundantToDoor<RoomId>, RoomId>> {
    for (const { roomId, doorId, door } of allDoors(campaign)) {
      const {
        config: { toRoom, toDoor, direction },
      } = door;
      if (
        toDoor === undefined ||
        toRoom === exitGameRoomId ||
        !(toRoom in campaign.rooms)
      ) {
        continue;
      }
      if (!toDoorIsRedundant(campaign, roomId, toRoom, direction, toDoor)) {
        continue;
      }
      yield {
        severity: "warning",
        roomId,
        itemIds: [doorId],
        msg: `Door ‘${itemIdMd(doorId)}’ in ‘${valueMd(roomId)}’ sets toDoor ‘${itemIdMd(toDoor)}’, but ‘${valueMd(toRoom)}’ has only one matching door back so it's unnecessary`,
        fixable: true,
        fixText: `Remove the redundant toDoor from door ‘${doorId}’ in ‘${roomId}’`,
        issueData: { roomId, doorId, toRoom },
        verifier: this,
      };
    }
  }
  fix(
    campaign: OptionallyNamedCampaign<RoomId>,
    { roomId, doorId, toRoom }: RedundantToDoor<RoomId>,
  ): OptionallyNamedCampaign<RoomId> {
    const door = campaign.rooms[roomId].items[doorId];
    if (
      door.type !== "door" ||
      door.config.toDoor === undefined ||
      !toDoorIsRedundant(
        campaign,
        roomId,
        toRoom,
        door.config.direction,
        door.config.toDoor,
      )
    ) {
      throw new Error(
        `cannot auto-fix toDoor on door ‘${doorId}’ in ‘${roomId}’: it isn't redundant`,
      );
    }
    return produce(campaign, (draft: OptionallyNamedCampaign<RoomId>) => {
      const draftDoor = draft.rooms[roomId].items[doorId];
      if (draftDoor.type === "door") {
        delete draftDoor.config.toDoor;
      }
    });
  }
}
