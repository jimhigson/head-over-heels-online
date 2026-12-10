import { entries } from "../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import { uncoveredPerimeterEdges } from "../helpers/roomPerimeter";

type RoomPerimeterCoverage<RoomId extends string> = {
  roomId: RoomId;
  gaps: number;
};

/**
 * D: a room whose floor has an outside edge with no wall or door covering it -
 * a gap in the perimeter the player could walk out of. Reported once per room
 * with the number of uncovered edges, since they usually come in runs.
 */
export class RoomPerimeterCoverageVerifier<
  RoomId extends string,
> implements CampaignVerifier<RoomPerimeterCoverage<RoomId>, RoomId> {
  readonly verifierName = "Gap in room perimeter";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<
    CampaignVerificationIssue<RoomPerimeterCoverage<RoomId>, RoomId>
  > {
    for (const [roomId, room] of entries(campaign.rooms)) {
      const uncovered = uncoveredPerimeterEdges(room);
      if (uncovered.length === 0) {
        continue;
      }
      const [{ x, y, direction }] = uncovered;
      yield {
        severity: "warning",
        itemIds: [],
        roomId,
        msg: `‘${valueMd(roomId)}’ has ${uncovered.length} perimeter edge${uncovered.length === 1 ? "" : "s"} with no wall or door (eg the ${valueMd(direction)} edge of square (${x}, ${y}))`,
        fixable: false,
        fixText: `Add walls or doors to close the perimeter of ‘${roomId}’`,
        issueData: { roomId, gaps: uncovered.length },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
