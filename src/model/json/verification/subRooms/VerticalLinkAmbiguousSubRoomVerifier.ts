import {
  type DirectionZ,
  oppositeDirectionZ,
} from "../../../../utils/vectors/vectors";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import { subRoomCells, verticalLinks } from "../helpers/verticalLinks";

type VerticalLinkAmbiguousSubRoom<RoomId extends string> = {
  roomId: RoomId;
  cellId: string;
  direction: DirectionZ;
  targetRoom: RoomId;
};

/**
 * a vertical link names no sub-room of a room with several sub-rooms leading
 * back - so which one it arrives in is ambiguous
 */
export class VerticalLinkAmbiguousSubRoomVerifier<
  RoomId extends string,
> implements CampaignVerifier<VerticalLinkAmbiguousSubRoom<RoomId>, RoomId> {
  readonly verifierName = "Vertical link needs a sub-room";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<VerticalLinkAmbiguousSubRoom<RoomId>, RoomId>
  > {
    for (const { roomId, cellId, direction, link } of verticalLinks(campaign)) {
      if (link.subRoom !== undefined || !(link.room in campaign.rooms)) {
        continue;
      }
      const returningDirection = oppositeDirectionZ(direction);
      const returningCellCount = subRoomCells(campaign)
        .filter(
          ({ roomId: cellRoomId, cell }) =>
            cellRoomId === link.room &&
            cell[returningDirection]?.room === roomId,
        )
        .reduce((count) => count + 1, 0);
      if (returningCellCount <= 1) {
        continue;
      }
      yield {
        severity: "error",
        itemIds: [],
        roomId,
        msg: `‘${valueMd(roomId)}’ links ${valueMd(direction)} to ‘${valueMd(link.room)}’ without naming a sub-room, but ${returningCellCount} sub-rooms of ‘${valueMd(link.room)}’ link back`,
        fixable: false,
        fixText: `Name which sub-room of ‘${link.room}’ the ${direction} link of ‘${roomId}’ leads to`,
        issueData: { roomId, cellId, direction, targetRoom: link.room },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
