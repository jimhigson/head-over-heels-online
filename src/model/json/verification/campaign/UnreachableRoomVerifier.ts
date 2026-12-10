import { entries } from "../../../../utils/entries";
import type { RoomGraph } from "../../../map/roomGridPositions";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import { reachableRoomIds, startRoomIds } from "../helpers/reachableRooms";

type UnreachableRoom<RoomId extends string> = {
  roomId: RoomId;
};

/**
 * a room that can't be reached from either player's start room by walking
 * through doors, teleporters or above/below links. Stays silent when there's no
 * start room at all (that's G1's job, and every room would otherwise flag).
 */
export class UnreachableRoomVerifier<
  RoomId extends string,
> implements CampaignVerifier<UnreachableRoom<RoomId>, RoomId> {
  readonly verifierName = "Unreachable room";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
    graph: RoomGraph<RoomId>,
  ): Generator<CampaignVerificationIssue<UnreachableRoom<RoomId>, RoomId>> {
    const starts = startRoomIds(campaign);
    if (starts.size === 0) {
      return;
    }
    const reached = reachableRoomIds(graph, starts);
    for (const [roomId] of entries(campaign.rooms)) {
      if (reached.has(roomId)) {
        continue;
      }
      yield {
        severity: "warning",
        itemIds: [],
        roomId,
        msg: `‘${valueMd(roomId)}’ can't be reached from either player's starting room`,
        fixable: false,
        fixText: `Connect ‘${roomId}’ to the rest of the campaign with a door, teleporter or above/below link`,
        issueData: { roomId },
        verifier: this,
      };
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
