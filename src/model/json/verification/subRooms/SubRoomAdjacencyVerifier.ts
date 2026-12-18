import { entries } from "../../../../utils/entries";
import type { OptionallyNamedCampaign } from "../../../modelTypes";
import {
  type CampaignVerificationIssue,
  type CampaignVerifier,
  notAutoFixable,
} from "../CampaignVerification";
import { valueMd } from "../helpers/messageMarkdown";
import {
  dividedCells,
  gridAdjacent,
  physicallyAdjacent,
} from "../helpers/subRoomGeometry";

type SubRoomAdjacency<RoomId extends string> = {
  roomId: RoomId;
  cellIds: [string, string];
};

/**
 * a pair of sub-rooms whose map (grid) adjacency disagrees with their
 * physical adjacency - either they sit next to each other on the map but their
 * floors don't touch, or their floors touch but they're apart on the map. Either
 * way the map won't line up with the rooms, so a warning.
 */
export class SubRoomAdjacencyVerifier<
  RoomId extends string,
> implements CampaignVerifier<SubRoomAdjacency<RoomId>, RoomId> {
  readonly verifierName = "Sub-room grid and physical adjacency disagree";
  *check(
    campaign: OptionallyNamedCampaign<RoomId>,
  ): Generator<CampaignVerificationIssue<SubRoomAdjacency<RoomId>, RoomId>> {
    for (const [roomId, room] of entries(campaign.rooms)) {
      const cells = dividedCells(room).toArray();
      for (let i = 0; i < cells.length; i++) {
        for (let j = i + 1; j < cells.length; j++) {
          const a = cells[i];
          const b = cells[j];
          const byGrid = gridAdjacent(a.cell, b.cell);
          const byPhysical = physicallyAdjacent(a.cell, b.cell);
          if (byGrid === byPhysical) {
            continue;
          }
          yield {
            severity: "warning",
            itemIds: [],
            roomId,
            msg:
              byGrid ?
                `Sub-rooms ‘${valueMd(a.cellId)}’ and ‘${valueMd(b.cellId)}’ of ‘${valueMd(roomId)}’ are next to each other on the map but their floors don't touch`
              : `Sub-rooms ‘${valueMd(a.cellId)}’ and ‘${valueMd(b.cellId)}’ of ‘${valueMd(roomId)}’ touch physically but aren't adjacent on the map`,
            fixable: false,
            fixText: `Line up the gridPosition and physicalPosition of sub-rooms ‘${a.cellId}’ and ‘${b.cellId}’ in ‘${roomId}’`,
            issueData: { roomId, cellIds: [a.cellId, b.cellId] },
            verifier: this,
          };
        }
      }
    }
  }
  fix(): OptionallyNamedCampaign<RoomId> {
    return notAutoFixable();
  }
}
