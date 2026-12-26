import { entries } from "../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import {
  cellHasInvertedExtent,
  dividedCells,
} from "../helpers/subRoomGeometry";

type SubRoomInvertedExtent<RoomId extends string> = {
  roomId: RoomId;
  cellId: string;
};

/**
 * a sub-room cell whose `physicalPosition` is empty or inverted (`from`
 * is not strictly before `to`), which would make the cell cover no squares.
 */
export class SubRoomInvertedExtentVerifier<
  RoomId extends string,
> implements CampaignVerifier<SubRoomInvertedExtent<RoomId>, RoomId> {
  readonly verifierName = "Sub-room with empty extent";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<SubRoomInvertedExtent<RoomId>, RoomId>
  > {
    for (const [roomId, room] of entries(campaign.rooms)) {
      for (const { cellId, cell } of dividedCells(room)) {
        if (!cellHasInvertedExtent(cell)) {
          continue;
        }
        yield {
          severity: "error",
          itemIds: [],
          roomId,
          msg: `Sub-room ‘${valueMd(cellId)}’ of ‘${valueMd(roomId)}’ has an empty or inverted extent (its ‘from’ corner isn't before its ‘to’ corner)`,
          fixable: false,
          fixText: `Fix the physicalPosition of sub-room ‘${cellId}’ in ‘${roomId}’`,
          issueData: { roomId, cellId },
          verifier: this,
        };
      }
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
