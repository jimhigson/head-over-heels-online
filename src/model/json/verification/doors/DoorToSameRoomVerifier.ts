import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { allDoors } from "../helpers/doorPartner";
import { itemIdMd, valueMd } from "../helpers/messageMarkdown";
import type { VerifiableCampaign } from "../VerifiableCampaign";

type DoorToSameRoom<RoomId extends string> = {
  roomId: RoomId;
  doorId: string;
};

/** F3: a door whose `toRoom` is its own room - the transition can't work */
export class DoorToSameRoomVerifier<
  RoomId extends string,
> implements CampaignVerifier<DoorToSameRoom<RoomId>, RoomId> {
  readonly verifierName = "Door to same room";
  *check(
    campaign: VerifiableCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<DoorToSameRoom<RoomId>, RoomId>> {
    for (const { roomId, doorId, door } of allDoors(campaign)) {
      if (door.config.toRoom !== roomId) {
        continue;
      }
      yield {
        severity: "error",
        roomId,
        itemIds: [doorId],
        msg: `Door ‘${itemIdMd(doorId)}’ in ‘${valueMd(roomId)}’ links back to its own room`,
        fixable: false,
        fixText: `Point door ‘${doorId}’ at a different room, or delete it`,
        issueData: { roomId, doorId },
        verifier: this,
      };
    }
  }
  fix(): VerifiableCampaign<RoomId> {
    return notAutoFixable();
  }
}
