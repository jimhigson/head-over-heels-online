import type { DirectionZ } from "../../../../utils/vectors/vectors";
import { subRoomById } from "../../../RoomJson";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import { verticalLinks } from "../helpers/verticalLinks";
import type { VerifiableCampaign } from "../VerifiableCampaign";

type VerticalLinkBadSubRoom<RoomId extends string> = {
  roomId: RoomId;
  cellId: string;
  direction: DirectionZ;
  targetRoom: RoomId;
  badSubRoom: string;
};

/** B8: a vertical link's `subRoom` names a cell that doesn't exist in the target */
export class VerticalLinkBadSubRoomVerifier<
  RoomId extends string,
> implements CampaignVerifier<VerticalLinkBadSubRoom<RoomId>, RoomId> {
  readonly verifierName = "Vertical link to missing sub-room";
  *check(
    campaign: VerifiableCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<VerticalLinkBadSubRoom<RoomId>, RoomId>
  > {
    for (const { roomId, cellId, direction, link } of verticalLinks(campaign)) {
      if (link.subRoom === undefined || !(link.room in campaign.rooms)) {
        continue;
      }
      if (subRoomById(campaign.rooms[link.room], link.subRoom) !== undefined) {
        continue;
      }
      yield {
        severity: "error",
        itemIds: [],
        roomId,
        msg: `‘${valueMd(roomId)}’ links ${valueMd(direction)} to sub-room ‘${valueMd(link.subRoom)}’ of ‘${valueMd(link.room)}’, which doesn't exist`,
        fixable: false,
        fixText: `Point the ${direction} link of ‘${roomId}’ at a real sub-room of ‘${link.room}’`,
        issueData: {
          roomId,
          cellId,
          direction,
          targetRoom: link.room,
          badSubRoom: link.subRoom,
        },
        verifier: this,
      };
    }
  }
  fix(): VerifiableCampaign<RoomId> {
    return notAutoFixable();
  }
}
