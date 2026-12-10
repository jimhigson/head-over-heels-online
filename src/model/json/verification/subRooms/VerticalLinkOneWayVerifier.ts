import {
  type DirectionZ,
  oppositeDirectionZ,
} from "../../../../utils/vectors/vectors";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import { roomVerticalLink } from "../../../RoomJson";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import { verticalLinks } from "../helpers/verticalLinks";

type VerticalLinkOneWay<RoomId extends string> = {
  roomId: RoomId;
  cellId: string;
  direction: DirectionZ;
  targetRoom: RoomId;
};

/**
 * a sub-room's above/below link whose target room is missing, or doesn't
 * link back. Detection only - which side to add the reverse link to is a
 * judgement call.
 */
export class VerticalLinkOneWayVerifier<
  RoomId extends string,
> implements CampaignVerifier<VerticalLinkOneWay<RoomId>, RoomId> {
  readonly verifierName = "One-way vertical link";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<VerticalLinkOneWay<RoomId>, RoomId>> {
    for (const { roomId, cellId, direction, link } of verticalLinks(campaign)) {
      const issueData = { roomId, cellId, direction, targetRoom: link.room };
      const back = oppositeDirectionZ(direction);
      if (!(link.room in campaign.rooms)) {
        yield {
          severity: "error",
          itemIds: [],
          roomId,
          msg: `‘${valueMd(roomId)}’ links ${valueMd(direction)} to ‘${valueMd(link.room)}’, which isn't a room in this campaign`,
          fixable: false,
          fixText: `Point the ${direction} link of ‘${roomId}’ at a real room`,
          issueData,
          verifier: this,
        };
        continue;
      }
      const reverse = roomVerticalLink(
        campaign.rooms[link.room],
        back,
        link.subRoom,
      );
      if (reverse !== undefined && reverse.room === roomId) {
        continue;
      }
      yield {
        severity: "error",
        itemIds: [],
        roomId,
        msg:
          reverse === undefined ?
            `‘${valueMd(roomId)}’ links ${valueMd(direction)} to ‘${valueMd(link.room)}’, which has no matching ${valueMd(back)} link back`
          : `‘${valueMd(roomId)}’ links ${valueMd(direction)} to ‘${valueMd(link.room)}’, but ‘${valueMd(link.room)}’ links ${valueMd(back)} to ‘${valueMd(reverse.room)}’ instead`,
        fixable: false,
        fixText: `Add a ${back} link from ‘${link.room}’ back to ‘${roomId}’`,
        issueData,
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
